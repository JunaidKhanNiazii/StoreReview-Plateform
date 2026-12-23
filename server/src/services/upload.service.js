import cloudinary from '../config/cloudinary.js';
import { ApiError } from '../utils/ApiError.js';

export function uploadImage(buffer, folder = 'storesreviewer') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (err, result) => {
        if (err) return reject(ApiError.badRequest('Image upload failed', 'UPLOAD_FAILED'));
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}