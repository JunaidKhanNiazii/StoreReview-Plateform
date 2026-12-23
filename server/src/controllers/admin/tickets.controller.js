import { asyncHandler } from '../../utils/asyncHandler.js';
import * as s from '../../services/admin/ticket.service.js';

export const list = asyncHandler(async (req, res) => res.json(await s.list({ ...req.query, adminId: req.user._id })));
export const detail = asyncHandler(async (req, res) => res.json(await s.detail(req.params.id)));
export const reply = asyncHandler(async (req, res) => res.json(await s.reply(req.user, req.params.id, req.body, req)));
export const status = asyncHandler(async (req, res) => res.json(await s.setStatus(req.user, req.params.id, req.body.status, req)));
export const assign = asyncHandler(async (req, res) => res.json(await s.assignToMe(req.user, req.params.id, req)));
export const note = asyncHandler(async (req, res) => res.json(await s.addNote(req.user, req.params.id, req.body.note, req)));

export const cannedList = asyncHandler(async (_q, res) => res.json(await s.listCanned()));
export const cannedCreate = asyncHandler(async (req, res) => res.status(201).json(await s.saveCanned(null, req.body, req)));
export const cannedUpdate = asyncHandler(async (req, res) => res.json(await s.saveCanned(req.params.id, req.body, req)));
export const cannedDelete = asyncHandler(async (req, res) => res.json(await s.removeCanned(req.params.id, req)));