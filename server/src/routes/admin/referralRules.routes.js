import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import * as c from '../../controllers/admin/referralRules.controller.js';
import { referralRulesSchema } from '../../validators/admin.validators.js';

const r = Router();
r.get('/referral-rules', c.get);
r.post('/referral-rules/preview', validate({ body: referralRulesSchema }), c.preview);
r.post('/referral-rules', validate({ body: referralRulesSchema }), c.save);
export default r;