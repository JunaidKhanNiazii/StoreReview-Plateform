import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { isProd } from '../config/env.js';

export function notFound(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`, 'ROUTE_NOT_FOUND'));
}

export function errorHandler(err, req, res, _next) {
  let status = 500;
  let code = 'SERVER_ERROR';
  let message = 'Something went wrong';
  let details;

  if (err instanceof ApiError) {
    ({ status, code, message, details } = err);
  } else if (err instanceof ZodError) {
    status = 400;
    code = 'VALIDATION_ERROR';
    message = 'Please check the highlighted fields';
    details = err.flatten().fieldErrors;
  } else if (err?.code === 11000) {
    // MongoDB unique index (duplicate bonus, duplicate txn ID, etc.)
    status = 409;
    code = 'DUPLICATE';
    message = 'This record already exists';
    details = err.keyValue;
  } else if (err?.name === 'CastError') {
    status = 400;
    code = 'INVALID_ID';
    message = 'Invalid id';
  } else if (err?.name === 'MulterError') {
    status = 400;
    code = 'UPLOAD_ERROR';
    message = err.message;
  }

  if (status >= 500) console.error(err);

  res.status(status).json({
    success: false,
    code,
    message,
    ...(details ? { details } : {}),
    ...(!isProd && status >= 500 ? { stack: err.stack } : {}),
  });
}