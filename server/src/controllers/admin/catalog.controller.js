import { asyncHandler } from '../../utils/asyncHandler.js';
import * as s from '../../services/admin/catalog.service.js';

export const pkgList = asyncHandler(async (_q, res) => res.json(await s.listPackages()));
export const pkgGet = asyncHandler(async (req, res) => res.json(await s.getPackage(req.params.id)));
export const pkgCreate = asyncHandler(async (req, res) => res.status(201).json(await s.createPackage(req.body, req)));
export const pkgUpdate = asyncHandler(async (req, res) => res.json(await s.updatePackage(req.params.id, req.body, req)));
export const pkgStatus = asyncHandler(async (req, res) => res.json(await s.setPackageStatus(req.params.id, req.body.status, req)));

export const plList = asyncHandler(async (_q, res) => res.json(await s.listPlatforms()));
export const plGet = asyncHandler(async (req, res) => res.json(await s.getPlatform(req.params.id)));
export const plCreate = asyncHandler(async (req, res) => res.status(201).json(await s.createPlatform(req.body, req)));
export const plUpdate = asyncHandler(async (req, res) => res.json(await s.updatePlatform(req.params.id, req.body, req)));
export const plStatus = asyncHandler(async (req, res) => res.json(await s.setPlatformStatus(req.params.id, req.body.status, req)));
export const plReorder = asyncHandler(async (req, res) => res.json(await s.reorderPlatform(req.params.id, req.body.direction, req)));