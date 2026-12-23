import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import * as c from '../../controllers/admin/approvals.controller.js';
import { reasonSchema, markPaidSchema, bulkSchema, bulkRejectSchema, listQuery } from '../../validators/admin.validators.js';

const r = Router();
r.get('/pending-counts', c.pendingCounts);

r.get('/package-requests', validate({ query: listQuery }), c.listPackageRequests);
r.post('/package-requests/:id/approve', c.pkgApprove);
r.post('/package-requests/:id/reject', validate({ body: reasonSchema }), c.pkgReject);

r.get('/task-submissions', validate({ query: listQuery }), c.listSubmissions);
r.post('/task-submissions/bulk-approve', validate({ body: bulkSchema }), c.subBulkApprove);
r.post('/task-submissions/bulk-reject', validate({ body: bulkRejectSchema }), c.subBulkReject);
r.post('/task-submissions/:id/approve', c.subApprove);
r.post('/task-submissions/:id/reject', validate({ body: reasonSchema }), c.subReject);

r.get('/withdrawals', validate({ query: listQuery }), c.listWithdrawals);
r.post('/withdrawals/:id/mark-paid', validate({ body: markPaidSchema }), c.wdMarkPaid);
r.post('/withdrawals/:id/reject', validate({ body: reasonSchema }), c.wdReject);
export default r;