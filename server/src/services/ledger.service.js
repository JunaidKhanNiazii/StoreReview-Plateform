import mongoose from 'mongoose';
import { Wallet, Transaction } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';

const isDupKey = (e) => e?.code === 11000;

/**
 * Ledger entry banata hai aur (agar affectsBalance) wallet update karta hai.
 * MUST: caller ek MongoDB session pass kare (withTransaction ke andar).
 * Duplicate uniqueKey par existing entry wapis aati hai, paisa dobara nahi jata.
 * Return: { tx, created }
 */
export async function postEntry(
    { userId, type, direction, amount, uniqueKey, status = 'credited', affectsBalance = true,
        referenceType = '', reference = null, reason = '', snapshot = {}, reversalOf = null },
    session
) {
    if (!session) throw new Error('postEntry requires a session');
    if (!Number.isInteger(amount) || amount <= 0) {
        throw ApiError.badRequest('Amount must be a positive whole number', 'INVALID_AMOUNT');
    }

    // Pehle check: pehle se maujood?
    const existing = await Transaction.findOne({ uniqueKey }).session(session);
    if (existing) return { tx: existing, created: false };

    // Wallet update (sirf agar paisa asal mein move hota hai)
    if (affectsBalance && status !== 'rejected') {
        const delta = direction === 'credit' ? amount : -amount;
        const filter = { user: userId };
        if (delta < 0) filter.balance = { $gte: -delta }; // negative nahi hone dena
        const res = await Wallet.updateOne(filter, { $inc: { balance: delta } }, { session });
        if (res.matchedCount === 0) {
            throw ApiError.badRequest('Insufficient balance', 'INSUFFICIENT_BALANCE');
        }
    }

    try {
        const doc = {
            user: userId, type, direction, amount, uniqueKey, status, affectsBalance,
            referenceType, reference, reason, snapshot
        };
        if (reversalOf) doc.reversalOf = reversalOf;
        const [tx] = await Transaction.create([doc], { session });
        return { tx, created: true };
    } catch (e) {
        if (isDupKey(e)) throw ApiError.conflict('Duplicate transaction', 'DUPLICATE_TRANSACTION');
        throw e;
    }
}

export const creditUser = (p, session) => postEntry({ ...p, direction: 'credit' }, session);
export const debitUser = (p, session) => postEntry({ ...p, direction: 'debit' }, session);

/** Pending entry ko final karna (jaise withdrawal pending -> completed) */
export async function setStatus(txId, status, session) {
    return Transaction.findByIdAndUpdate(txId, { status }, { new: true, session });
}

/**
 * Reversal: original ka ulta nayi entry. Original kabhi edit nahi hota
 * (sirf status 'reversed' ka flag lagta hai).
 */
export async function reverseEntry({ txId, reason, adminId }, session) {
    const orig = await Transaction.findById(txId).session(session);
    if (!orig) throw ApiError.notFound('Transaction not found');
    if (orig.type === 'reversal') {
        throw ApiError.badRequest('A reversal cannot be reversed', 'CANNOT_REVERSE');
    }
    if (!['credited', 'completed'].includes(orig.status)) {
        throw ApiError.badRequest('Only credited or completed entries can be reversed', 'CANNOT_REVERSE');
    }
    if (!orig.affectsBalance) {
        throw ApiError.badRequest('This entry does not affect balance', 'CANNOT_REVERSE');
    }
    if (['package_purchase', 'withdrawal_refund'].includes(orig.type)) {
        throw ApiError.badRequest('This type cannot be reversed', 'CANNOT_REVERSE');
    }

    const direction = orig.direction === 'credit' ? 'debit' : 'credit';
    const { tx } = await postEntry(
        {
            userId: orig.user, type: 'reversal', direction, amount: orig.amount,
            uniqueKey: `reversal:${orig._id}`, reversalOf: orig._id, reason,
            referenceType: 'transaction', reference: orig._id,
            snapshot: { originalType: orig.type, by: String(adminId) },
        },
        session
    );
    await Transaction.updateOne({ _id: orig._id }, { status: 'reversed' }, { session });
    return tx;
}

/** Admin balance adjust (reason zaroori) */
export function adjustBalance({ userId, direction, amount, reason, adminId }, session) {
    if (!reason || reason.trim().length < 10) {
        throw ApiError.badRequest('Reason must be at least 10 characters', 'REASON_REQUIRED');
    }
    return postEntry(
        {
            userId, type: 'admin_adjustment', direction, amount,
            uniqueKey: `admin_adjustment:${userId}:${Date.now()}`,
            reason, referenceType: 'admin', snapshot: { by: String(adminId) },
        },
        session
    );
}

/** Wallet ka balance ledger se match karta hai ya nahi (mismatch warning ke liye) */
export async function ledgerCheck(userId) {
    const uid = new mongoose.Types.ObjectId(userId);
    const [agg] = await Transaction.aggregate([
        { $match: { user: uid, affectsBalance: true, status: { $ne: 'rejected' } } },
        { $group: { _id: null, total: { $sum: { $cond: [{ $eq: ['$direction', 'credit'] }, '$amount', { $multiply: ['$amount', -1] }] } } } },
    ]);
    const wallet = await Wallet.findOne({ user: uid });
    const computed = agg?.total || 0;
    return { stored: wallet?.balance ?? 0, computed, match: (wallet?.balance ?? 0) === computed };
}

/** Wallet figures: total earned, pending, bonus, referral, withdrawals (ledger se) */
export async function walletSummary(userId) {
    const uid = new mongoose.Types.ObjectId(userId);
    const rows = await Transaction.aggregate([
        { $match: { user: uid } },
        { $group: { _id: { type: '$type', status: '$status', direction: '$direction' }, total: { $sum: '$amount' } } },
    ]);
    const sum = (fn) => rows.filter((r) => fn(r._id)).reduce((s, r) => s + r.total, 0);
    const wallet = await Wallet.findOne({ user: uid });
    return {
        currentBalance: wallet?.balance ?? 0,
        approvedTaskPayments: sum((k) => ['task_payment', 'task_bonus'].includes(k.type) && k.status === 'credited'),
        bonusAmount: sum((k) => k.type === 'bonus' && k.status === 'credited')
            - sum((k) => k.type === 'bonus_revoke' && k.status === 'credited'),
        referralCommission: sum((k) => k.type === 'referral_commission' && k.status === 'credited'),
        pendingWithdrawal: sum((k) => k.type === 'withdrawal' && k.status === 'pending'),
        totalApprovedWithdrawal: sum((k) => k.type === 'withdrawal' && k.status === 'completed'),
    };
}