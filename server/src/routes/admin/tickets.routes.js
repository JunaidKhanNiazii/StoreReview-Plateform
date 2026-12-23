import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import * as c from '../../controllers/admin/tickets.controller.js';
import {
  ticketListQuery, ticketReplySchema, ticketStatusSchema, noteSchema, cannedSchema,
} from '../../validators/admin.validators.js';

const r = Router();
// canned-replies pehle, warna :id samajh liya jata
r.get('/tickets/canned-replies', c.cannedList);
r.post('/tickets/canned-replies', validate({ body: cannedSchema }), c.cannedCreate);
r.put('/tickets/canned-replies/:id', validate({ body: cannedSchema }), c.cannedUpdate);
r.delete('/tickets/canned-replies/:id', c.cannedDelete);

r.get('/tickets', validate({ query: ticketListQuery }), c.list);
r.get('/tickets/:id', c.detail);
r.post('/tickets/:id/reply', validate({ body: ticketReplySchema }), c.reply);
r.patch('/tickets/:id/status', validate({ body: ticketStatusSchema }), c.status);
r.post('/tickets/:id/assign', c.assign);
r.post('/tickets/:id/notes', validate({ body: noteSchema }), c.note);
export default r;