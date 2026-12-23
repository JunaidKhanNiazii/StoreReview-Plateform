import { asyncHandler } from '../utils/asyncHandler.js';
import * as t from '../services/task.service.js';

export const platforms = asyncHandler(async (req, res) => res.json(await t.listPlatforms(req.user)));
export const stores = asyncHandler(async (req, res) => res.json(await t.listStores(req.user, req.params.platformId)));
export const start = asyncHandler(async (req, res) => res.json(await t.startTask(req.user, req.params.storeId)));
export const progress = asyncHandler(async (req, res) => res.json(await t.reportProgress(req.user, req.params.id, req.body)));
export const openLink = asyncHandler(async (req, res) => res.json(await t.openLink(req.user, req.params.id)));
export const complete = asyncHandler(async (req, res) => res.json(await t.completeStep(req.user, req.params.id, req.body.step)));
export const submit = asyncHandler(async (req, res) => res.status(201).json(await t.submit(req.user, req.params.id, req.body, req)));