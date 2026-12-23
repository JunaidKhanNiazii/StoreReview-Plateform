import { PaymentMethod, UserPaymentAccount } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { Withdrawal } from '../models/index.js';

const MAX_ACCOUNTS = 3;

export const methods = asyncHandler(async (_req, res) => {
    res.json(await PaymentMethod.find({ status: 'active' }).sort({ order: 1 }));
});

export const listAccounts = asyncHandler(async (req, res) => {
    res.json(await UserPaymentAccount.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: 1 }));
});

export const saveAccount = asyncHandler(async (req, res) => {
    const b = req.body;
    const method = await PaymentMethod.findOne({ _id: b.methodId, status: 'active' });
    if (!method) throw ApiError.badRequest('Payment method not available', 'METHOD_UNAVAILABLE');

    let acc = req.params.id ? await UserPaymentAccount.findOne({ _id: req.params.id, user: req.user._id }) : null;
    if (req.params.id && !acc) throw ApiError.notFound('Account not found');

    if (!acc) {
        const count = await UserPaymentAccount.countDocuments({ user: req.user._id });
        if (count >= MAX_ACCOUNTS) throw ApiError.badRequest(`Maximum ${MAX_ACCOUNTS} accounts allowed`, 'LIMIT_REACHED');
        acc = new UserPaymentAccount({ user: req.user._id });
    }
    acc.method = b.methodId;
    acc.accountTitle = b.accountTitle;
    acc.accountNumber = b.accountNumber;
    const makeDefault = b.isDefault || !(await UserPaymentAccount.exists({ user: req.user._id, _id: { $ne: acc._id } }));
    if (makeDefault) {
        await UserPaymentAccount.updateMany({ user: req.user._id }, { isDefault: false });
        acc.isDefault = true;
    }
    await acc.save();
    res.status(req.params.id ? 200 : 201).json(acc);
});

export const setDefault = asyncHandler(async (req, res) => {
    const acc = await UserPaymentAccount.findOne({ _id: req.params.id, user: req.user._id });
    if (!acc) throw ApiError.notFound('Account not found');
    await UserPaymentAccount.updateMany({ user: req.user._id }, { isDefault: false });
    acc.isDefault = true;
    await acc.save();
    res.json(acc);
});

export const removeAccount = asyncHandler(async (req, res) => {
    // Pending withdrawal wali check Part 5B mein judegi
    const found = await UserPaymentAccount.findOne({ _id: req.params.id, user: req.user._id });
    if (found && (await Withdrawal.exists({ user: req.user._id, status: 'pending', accountNumber: found.accountNumber }))) {
        throw ApiError.badRequest('A pending withdrawal uses this account', 'ACCOUNT_IN_USE');
    }
    const acc = await UserPaymentAccount.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!acc) throw ApiError.notFound('Account not found');
    if (acc.isDefault) {
        const next = await UserPaymentAccount.findOne({ user: req.user._id });
        if (next) { next.isDefault = true; await next.save(); }
    }
    res.json({ success: true });
});