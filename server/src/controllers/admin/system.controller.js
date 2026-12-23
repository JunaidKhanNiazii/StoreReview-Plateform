import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiError } from '../../utils/ApiError.js';
import * as methods from '../../services/admin/paymentMethod.service.js';
import * as settings from '../../services/admin/settings.admin.service.js';
import { uploadImage } from '../../services/upload.service.js';
import { settingsSchemas } from '../../validators/admin.validators.js';

export const pmList = asyncHandler(async (_q, res) => res.json(await methods.list()));
export const pmGet = asyncHandler(async (req, res) => res.json(await methods.get(req.params.id)));
export const pmCreate = asyncHandler(async (req, res) => res.status(201).json(await methods.create(req.body, req)));
export const pmUpdate = asyncHandler(async (req, res) => res.json(await methods.update(req.params.id, req.body, req)));
export const pmStatus = asyncHandler(async (req, res) => res.json(await methods.setStatus(req.params.id, req.body.status, req)));
export const pmReorder = asyncHandler(async (req, res) => res.json(await methods.reorder(req.params.id, req.body.direction, req)));

export const stAll = asyncHandler(async (_q, res) => res.json(await settings.listAll()));
export const stGet = asyncHandler(async (req, res) => res.json(await settings.get(req.params.section)));
export const stUpdate = asyncHandler(async (req, res) => {
  const schema = settingsSchemas[req.params.section];
  if (!schema) throw ApiError.notFound('Unknown settings section', 'SECTION_NOT_FOUND');
  const values = schema.parse(req.body); // zod error errorHandler pakad lega
  res.json(await settings.update(req.user, req.params.section, values, req));
});

export const upload = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Image file is required', 'FILE_REQUIRED');
  res.status(201).json(await uploadImage(req.file.buffer, 'storesreviewer/admin'));
});