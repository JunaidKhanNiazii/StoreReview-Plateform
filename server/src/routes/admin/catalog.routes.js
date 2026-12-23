import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import * as c from '../../controllers/admin/catalog.controller.js';
import { packageSchema, platformSchema, statusSchema, reorderSchema } from '../../validators/admin.validators.js';

const r = Router();
r.get('/packages', c.pkgList);
r.post('/packages', validate({ body: packageSchema }), c.pkgCreate);
r.get('/packages/:id', c.pkgGet);
r.put('/packages/:id', validate({ body: packageSchema }), c.pkgUpdate);
r.patch('/packages/:id/status', validate({ body: statusSchema }), c.pkgStatus);

r.get('/platforms', c.plList);
r.post('/platforms', validate({ body: platformSchema }), c.plCreate);
r.get('/platforms/:id', c.plGet);
r.put('/platforms/:id', validate({ body: platformSchema }), c.plUpdate);
r.patch('/platforms/:id/status', validate({ body: statusSchema }), c.plStatus);
r.patch('/platforms/:id/reorder', validate({ body: reorderSchema }), c.plReorder);
export default r;