import { asyncHandler } from '../../utils/asyncHandler.js';
import * as dash from '../../services/admin/dashboard.service.js';
import * as audit from '../../services/admin/auditList.service.js';

export const dashboard = asyncHandler(async (_q, res) => res.json(await dash.getDashboard()));
export const auditList = asyncHandler(async (req, res) => res.json(await audit.list(req.query)));
export const auditDetail = asyncHandler(async (req, res) => res.json(await audit.detail(req.params.id)));