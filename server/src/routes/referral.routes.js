import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { team } from '../controllers/referral.controller.js';
const r = Router();
r.get('/team', requireAuth, team);
export default r;