import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { imageUpload } from '../../middleware/upload.js';
import * as c from '../../controllers/admin/system.controller.js';
import { methodSchema, statusSchema, reorderSchema } from '../../validators/admin.validators.js';

const r = Router();
r.get('/payment-methods', c.pmList);
r.post('/payment-methods', validate({ body: methodSchema }), c.pmCreate);
r.get('/payment-methods/:id', c.pmGet);
r.put('/payment-methods/:id', validate({ body: methodSchema }), c.pmUpdate);
r.patch('/payment-methods/:id/status', validate({ body: statusSchema }), c.pmStatus);
r.patch('/payment-methods/:id/reorder', validate({ body: reorderSchema }), c.pmReorder);

r.get('/settings', c.stAll);
r.get('/settings/:section', c.stGet);
r.put('/settings/:section', c.stUpdate);

r.post('/upload', imageUpload, c.upload);
export default r;