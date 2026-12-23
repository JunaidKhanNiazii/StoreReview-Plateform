import {
    Platform, Store, Task, TaskSession, TaskSubmission, User,
} from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { pktDateKey } from '../utils/date.js';
import { getActivePackage } from './package.service.js';
import { getSection } from './settings.service.js';

const SEC = 1000;

async function context(user) {
    const [current, ts] = await Promise.all([getActivePackage(user._id), getSection('tasks')]);
    const dayKey = pktDateKey();
    const todayCount = await TaskSubmission.countDocuments({
        user: user._id, dayKey, status: { $in: ['pending', 'approved'] },
    });
    const limit = current?.snapshot.dailyTaskLimit || ts.dailyTaskLimit;
    return { current, dayKey, limit, left: Math.max(limit - todayCount, 0), ts };
}

function platformState(p, current) {
  if (p.status === 'coming_soon') return 'soon';
  if (p.status !== 'active') return 'hidden';
  if (!current) return 'locked';
  const allowed = (p.allowedPackageIds || []).map(String);
  return allowed.includes(String(current.package)) ? 'open' : 'locked';
}

export async function listPlatforms(user) {
    const ctx = await context(user);
    const platforms = await Platform.find({ status: { $ne: 'inactive' } }).sort({ order: 1 });
    return {
        platforms: platforms.map((p) => ({ ...p.toJSON(), state: platformState(p, ctx.current) })),
        currentPackage: ctx.current && { packageId: String(ctx.current.package), status: ctx.current.status, expiryDate: ctx.current.expiryDate },
        tasksToday: { left: ctx.left, limit: ctx.limit },
    };
}

async function assertPlatformOpen(user, platformId) {
    const ctx = await context(user);
    const p = await Platform.findById(platformId);
    if (!p) throw ApiError.notFound('Platform not found', 'PLATFORM_NOT_FOUND');
    if (platformState(p, ctx.current) !== 'open') {
        throw ApiError.forbidden('This platform is not available for your package', 'PLATFORM_LOCKED');
    }
    return { p, ctx };
}

export async function listStores(user, platformId) {
    const { p, ctx } = await assertPlatformOpen(user, platformId);
    const stores = await Store.find({ platform: platformId, status: 'active' }).sort({ displayOrder: 1 });
    const tasks = await Task.find({ store: { $in: stores.map((s) => s._id) }, status: 'active' });
    const subs = await TaskSubmission.find({
        user: user._id, dayKey: ctx.dayKey, status: { $in: ['pending', 'approved'] },
    });
    const subByStore = new Map(subs.map((s) => [String(s.store), s.status]));
    const taskByStore = new Map(tasks.map((t) => [String(t.store), t]));

    return {
        platform: p.toJSON(),
        tasksToday: { left: ctx.left, limit: ctx.limit },
        stores: stores
            .filter((s) => taskByStore.has(String(s._id)))
            .map((s) => {
                const t = taskByStore.get(String(s._id));
                const sub = subByStore.get(String(s._id));
                const todayStatus = sub || (ctx.left <= 0 ? 'limit_reached' : 'available');
                return {
                    ...s.toJSON(),
                    task: { id: t.id, type: t.type, payment: effectivePayment(t, ctx.current), bonus: t.bonusEnabled ? t.bonusAmount : 0 },
                    todayStatus,
                };
            }),
    };
}

function effectivePayment(task, current) {
    const key = current ? String(current.package) : null;
    const override = key && task.perPackagePayment?.get(key);
    return override ?? task.payment;
}

export async function startTask(user, storeId) {
    const store = await Store.findById(storeId);
    if (!store || store.status !== 'active') throw ApiError.notFound('Store not found', 'STORE_NOT_FOUND');
    const { ctx } = await assertPlatformOpen(user, store.platform);
    const task = await Task.findOne({ store: storeId, status: 'active' });
    if (!task) throw ApiError.notFound('No task available', 'TASK_NOT_AVAILABLE');

    if (await TaskSubmission.exists({ user: user._id, store: storeId, dayKey: ctx.dayKey, status: { $in: ['pending', 'approved'] } })) {
        throw ApiError.conflict('You already submitted this store today', 'ALREADY_SUBMITTED');
    }
    if (ctx.left <= 0) throw ApiError.badRequest('Daily task limit reached', 'DAILY_LIMIT_REACHED');

    // Purana khula session isi store ka ho to wahi wapis (timer reset ka fayda na uthaye)
    let session = await TaskSession.findOne({
        user: user._id, task: task._id, dayKey: ctx.dayKey, submitted: false, expiresAt: { $gt: new Date() },
    });
    if (!session) {
        session = await TaskSession.create({
            user: user._id, task: task._id, store: storeId, dayKey: ctx.dayKey,
            expiresAt: new Date(Date.now() + ctx.ts.sessionTimeoutMinutes * 60 * SEC),
            requirements: {
                minViewSeconds: task.minViewSeconds, minAwaySeconds: task.minAwaySeconds, minReviewChars: task.minReviewChars,
            },
        });
    }

    return {
        sessionId: session.id,
        serverStartedAt: session.startedAt,
        expiresAt: session.expiresAt,
        completedSteps: session.completedSteps,
        requirements: session.requirements,
        store: store.toJSON(),
        task: {
            id: task.id, type: task.type, title: task.title, instructions: task.instructions,
            payment: effectivePayment(task, ctx.current), bonus: task.bonusEnabled ? task.bonusAmount : 0,
            imageUrls: task.imageUrls, videoUrl: task.videoUrl, videoDuration: task.videoDuration,
            linkTitle: task.linkTitle, // linkUrl yahan nahi, sirf open-link se milega
            rules: (await getSection('rules')).task,
        },
    };
}

async function loadSession(user, id) {
    const s = await TaskSession.findOne({ _id: id, user: user._id });
    if (!s) throw ApiError.notFound('Task session not found', 'SESSION_EXPIRED');
    if (s.expiresAt < new Date()) throw ApiError.badRequest('Session expired', 'SESSION_EXPIRED');
    if (s.submitted) throw ApiError.conflict('Already submitted', 'ALREADY_SUBMITTED');
    const task = await Task.findById(s.task);
    return { s, task };
}

// Client ka bheja hua time par bharosa nahi: sirf utna add jitna asal waqt guzra
export async function reportProgress(user, id, { kind, visibleSeconds = 0, watchedSeconds = 0, ended = false }) {
    const { s, task } = await loadSession(user, id);
    const now = Date.now();
    const elapsed = s.lastProgressAt ? (now - s.lastProgressAt.getTime()) / SEC : 0;
    const cap = s.lastProgressAt ? Math.min(elapsed + 1, 6) : 0; // 1 second ki chhoot (network jitter)

    if (kind === 'image') {
        const delta = Math.min(Math.max(visibleSeconds - s.visibleSeconds, 0), cap);
        s.visibleSeconds += delta;
    } else if (kind === 'video') {
        const delta = Math.min(Math.max(watchedSeconds - s.watchedSeconds, 0), cap);
        s.watchedSeconds = Math.min(s.watchedSeconds + delta, task.videoDuration || 0);
        if (ended && s.watchedSeconds >= (task.videoDuration || 0) * 0.95) s.videoEnded = true;
    } else {
        throw ApiError.badRequest('Invalid progress kind', 'INVALID_KIND');
    }
    s.lastProgressAt = new Date(now);
    await s.save();
    return { visibleSeconds: Math.floor(s.visibleSeconds), watchedSeconds: Math.floor(s.watchedSeconds) };
}

export async function openLink(user, id) {
    const { s, task } = await loadSession(user, id);
    if (task.type !== 'link') throw ApiError.badRequest('Not a link task', 'INVALID_STEP');
    s.linkOpenedAt = new Date();
    await s.save();
    return { url: task.linkUrl, serverOpenedAt: s.linkOpenedAt };
}

export async function completeStep(user, id, step) {
    const { s, task } = await loadSession(user, id);
    const r = s.requirements;
    const fail = (msg) => { throw ApiError.badRequest(msg, 'REQUIREMENT_NOT_MET'); };

    if (step === 'image_viewed') {
        if (task.type !== 'image') fail('Not an image task');
        if (s.visibleSeconds < r.minViewSeconds) fail(`Please view for ${Math.ceil(r.minViewSeconds - s.visibleSeconds)} more seconds`);
    } else if (step === 'video_watched') {
        if (task.type !== 'video') fail('Not a video task');
        if (!s.videoEnded || s.watchedSeconds < (task.videoDuration || 0) * 0.95) fail('Please watch the full video');
    } else if (step === 'link_opened') {
        if (task.type !== 'link') fail('Not a link task');
        if (!s.linkOpenedAt) fail('Open the link first');
        const away = (Date.now() - s.linkOpenedAt.getTime()) / SEC;
        if (away < r.minAwaySeconds) fail(`Please spend at least ${Math.ceil(r.minAwaySeconds - away)} more seconds on the link page`);
    } else {
        throw ApiError.badRequest('Invalid step', 'INVALID_STEP');
    }
    if (!s.completedSteps.includes(step)) s.completedSteps.push(step);
    await s.save();
    return { success: true, completedStep: step };
}

const STEP_FOR = { image: 'image_viewed', video: 'video_watched', link: 'link_opened' };

export async function submit(user, id, { rating, reviewText = '' }, req) {
    const { s, task } = await loadSession(user, id);
    const r = s.requirements;
    if (!s.completedSteps.includes(STEP_FOR[task.type])) {
        throw ApiError.badRequest('Complete the task step first', 'STEP_NOT_COMPLETED');
    }
    const text = reviewText.trim();
    if (text.length < r.minReviewChars) {
        throw ApiError.badRequest(`Review must be at least ${r.minReviewChars} characters`, 'REVIEW_TOO_SHORT');
    }
    if (rating <= 2 && !text) throw ApiError.badRequest('Please explain a low rating', 'REVIEW_REQUIRED');

    const ctx = await context(user);
    if (ctx.left <= 0) throw ApiError.badRequest('Daily task limit reached', 'DAILY_LIMIT_REACHED');

    const store = await Store.findById(s.store).populate('platform');
    const payment = effectivePayment(task, ctx.current);
    const bonus = task.bonusEnabled ? task.bonusAmount : 0;
    const away = s.linkOpenedAt ? Math.floor((Date.now() - s.linkOpenedAt.getTime()) / SEC) : 0;

    const flags = [];
    if (await TaskSubmission.exists({ user: { $ne: user._id }, reviewText: text, createdAt: { $gt: new Date(Date.now() - 7 * 86400000) } })) {
        flags.push('duplicate_review_text');
    }
    if (req?.ip && await TaskSubmission.exists({ user: { $ne: user._id }, ip: req.ip, dayKey: ctx.dayKey })) flags.push('same_ip');

    let sub;
    try {
        sub = await TaskSubmission.create({
            user: user._id, task: task._id, store: s.store, platform: store.platform._id, session: s._id,
            dayKey: ctx.dayKey, taskType: task.type, rating, reviewText: text,
            payment, bonus, total: payment + bonus,
            storeSnapshot: { name: store.name, platformName: store.platform.name },
            evidence: {
                startedAt: s.startedAt,
                timeSpentSeconds: Math.floor((Date.now() - s.startedAt.getTime()) / SEC),
                videoWatchedPercent: task.videoDuration ? Math.round((s.watchedSeconds / task.videoDuration) * 100) : undefined,
                linkOpenedAt: s.linkOpenedAt, timeAwaySeconds: away,
                checks: [{ label: 'Required step completed', passed: true }],
            },
            ip: req?.ip, flags,
        });
    } catch (e) {
        if (e?.code === 11000) throw ApiError.conflict('You already submitted this store today', 'ALREADY_SUBMITTED');
        throw e;
    }
    s.submitted = true;
    await s.save();
    // verificationRequired = false wale auto-credit Part 6 (approve service) mein judega
    return { success: true, status: 'pending', submissionId: sub.id, total: sub.total, payment, bonus };
}