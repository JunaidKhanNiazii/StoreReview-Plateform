import { asyncHandler } from '../../utils/asyncHandler.js';
import * as stores from '../../services/admin/store.service.js';
import * as tasks from '../../services/admin/task.service.js';

export const stList = asyncHandler(async (req, res) => res.json(await stores.list(req.query)));
export const stGet = asyncHandler(async (req, res) => res.json(await stores.get(req.params.id)));
export const stCreate = asyncHandler(async (req, res) => res.status(201).json(await stores.create(req.body, req)));
export const stUpdate = asyncHandler(async (req, res) => res.json(await stores.update(req.params.id, req.body, req)));
export const stStatus = asyncHandler(async (req, res) => res.json(await stores.setStatus(req.params.id, req.body.status, req)));
export const stBulk = asyncHandler(async (req, res) => res.json(await stores.bulkStatus(req.body.ids, req.body.status, req)));
export const stRemove = asyncHandler(async (req, res) => res.json(await stores.remove(req.params.id, req)));

export const tkList = asyncHandler(async (req, res) => res.json(await tasks.list(req.query)));
export const tkGet = asyncHandler(async (req, res) => res.json(await tasks.get(req.params.id)));
export const tkCreate = asyncHandler(async (req, res) => res.status(201).json(await tasks.create(req.body, req)));
export const tkUpdate = asyncHandler(async (req, res) => res.json(await tasks.update(req.params.id, req.body, req)));
export const tkDuplicate = asyncHandler(async (req, res) => res.status(201).json(await tasks.duplicate(req.params.id, req)));
export const tkStatus = asyncHandler(async (req, res) => res.json(await tasks.setStatus(req.params.id, req.body.status, req)));
export const tkBulk = asyncHandler(async (req, res) => res.json(await tasks.bulkStatus(req.body.ids, req.body.status, req)));
export const tkPending = asyncHandler(async (req, res) => res.json({ pending: await tasks.pendingCount(req.params.id) }));