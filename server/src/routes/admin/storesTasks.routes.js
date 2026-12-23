import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import * as c from '../../controllers/admin/storesTasks.controller.js';
import {
  storeSchema, taskSchema, statusSchema, bulkStatusSchema, storeListQuery, taskListQuery,
} from '../../validators/admin.validators.js';

const r = Router();
r.get('/stores', validate({ query: storeListQuery }), c.stList);
r.post('/stores', validate({ body: storeSchema }), c.stCreate);
r.post('/stores/bulk-status', validate({ body: bulkStatusSchema }), c.stBulk);
r.get('/stores/:id', c.stGet);
r.put('/stores/:id', validate({ body: storeSchema }), c.stUpdate);
r.patch('/stores/:id/status', validate({ body: statusSchema }), c.stStatus);
r.delete('/stores/:id', c.stRemove);

r.get('/tasks', validate({ query: taskListQuery }), c.tkList);
r.post('/tasks', validate({ body: taskSchema }), c.tkCreate);
r.post('/tasks/bulk-status', validate({ body: bulkStatusSchema }), c.tkBulk);
r.get('/tasks/:id', c.tkGet);
r.put('/tasks/:id', validate({ body: taskSchema }), c.tkUpdate);
r.post('/tasks/:id/duplicate', c.tkDuplicate);
r.patch('/tasks/:id/status', validate({ body: statusSchema }), c.tkStatus);
r.get('/tasks/:id/pending', c.tkPending);
export default r;