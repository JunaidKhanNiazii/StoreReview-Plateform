import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { list } from '../controllers/bonus.controller.js';
const r = Router();
r.get('/', requireAuth, list);
export default r;