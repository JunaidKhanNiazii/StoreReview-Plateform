import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as c from '../controllers/notification.controller.js';
import { notificationQuery } from '../validators/user.validators.js';

const r = Router();
r.use(requireAuth);
r.get('/', validate({ query: notificationQuery }), c.list);
r.get('/unread-count', c.unreadCount);
r.post('/read-all', c.markAllRead);
r.post('/:id/read', c.markRead);
r.delete('/:id', c.remove);
export default r;