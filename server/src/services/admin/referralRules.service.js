import { ReferralRule, Package } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { logAudit } from '../audit.service.js';

const key = (c) => `${c.level}:${c.package}`;

async function current() {
  return ReferralRule.findOne({ isCurrent: true });
}

// Pichle aur naye cells ka farq
async function diffCells(prev, nextCells) {
  const pkgs = await Package.find().select('name');
  const name = new Map(pkgs.map((p) => [String(p._id), p.name]));
  const old = new Map((prev?.cells || []).map((c) => [key(c), c.amount]));
  const next = new Map(nextCells.map((c) => [key(c), c.amount]));
  const out = [];
  for (const [k, to] of next) {
    const from = old.get(k) ?? 0;
    if (from !== to) {
      const [level, pkg] = k.split(':');
      out.push({ level: Number(level), package: name.get(pkg) || pkg, from, to });
    }
  }
  for (const [k, from] of old) {
    if (!next.has(k) && from !== 0) {
      const [level, pkg] = k.split(':');
      out.push({ level: Number(level), package: name.get(pkg) || pkg, from, to: 0 });
    }
  }
  return out;
}

export async function getCurrent() {
  const rule = await current();
  if (!rule) return { version: 0, levels: 0, cells: [], history: [] };
  const history = await ReferralRule.find().sort({ version: -1 }).select('version createdAt createdBy changedCells note');
  return { ...rule.toJSON(), history };
}

export async function preview({ cells }) {
  return { diff: await diffCells(await current(), cells) };
}

export async function save(admin, { levels, cells, note }, req) {
  const prev = await current();
  const diff = await diffCells(prev, cells);
  if (prev && diff.length === 0 && prev.levels === levels) {
    throw ApiError.badRequest('No changes to save', 'NO_CHANGES');
  }
  const pkgIds = new Set((await Package.find().select('_id')).map((p) => String(p._id)));
  if (cells.some((c) => !pkgIds.has(c.package))) throw ApiError.badRequest('Unknown package in cells', 'INVALID_PACKAGE');

  const created = await withTransaction(async (session) => {
    await ReferralRule.updateMany({ isCurrent: true }, { isCurrent: false }, { session });
    const [r] = await ReferralRule.create([{
      version: (prev?.version || 0) + 1, levels, cells, isCurrent: true,
      createdBy: admin._id, changedCells: diff, note: note || 'Rules updated',
    }], { session });
    return r;
  });
  await logAudit({ req, action: `Referral rules v${created.version}`, actionType: 'update',
    entityType: 'referral_rule', entityId: created._id, summary: `${diff.length} cells changed`,
    before: { version: prev?.version }, after: { version: created.version, diff } });
  return created;
}