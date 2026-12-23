import { Router } from 'express';
import authRoutes from './auth.routes.js';
import packageRoutes from './package.routes.js';
import paymentRoutes from './payment.routes.js';
import uploadRoutes from './upload.routes.js';
import walletRoutes from './wallet.routes.js';
import userRoutes from './user.routes.js';
import notificationRoutes from './notification.routes.js';
import taskRoutes from './task.routes.js';
import referralRoutes from './referral.routes.js';
import bonusRoutes from './bonus.routes.js';
import supportRoutes from './support.routes.js';
import adminRoutes from './admin/index.js';
import { maintenanceGuard } from '../middleware/maintenance.js';
import { getSection } from '../services/settings.service.js';

const r = Router();
r.use(maintenanceGuard);
r.get('/public/settings', async (_req, res) => {
    const w = await getSection('withdrawals');
    res.json({ approvalTimeText: w.approvalTimeText, processingTime: w.processingTime });
});
r.use('/auth', authRoutes);
r.use('/packages', packageRoutes);
r.use('/payment', paymentRoutes);
r.use('/uploads', uploadRoutes);
r.use('/wallet', walletRoutes);
r.use('/user', userRoutes);
r.use('/notifications', notificationRoutes);
r.use('/tasks', taskRoutes);
r.use('/referral', referralRoutes);
r.use('/bonuses', bonusRoutes);
r.use('/support', supportRoutes);
r.use('/admin', adminRoutes);



export default r;