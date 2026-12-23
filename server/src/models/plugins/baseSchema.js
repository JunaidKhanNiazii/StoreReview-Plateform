// _id ko id banata hai, __v hata deta hai
export function applyBase(schema) {
  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret) => {
      ret.id = String(ret._id);
      delete ret._id;
      return ret;
    },
  });
  schema.set('toObject', { virtuals: true, versionKey: false });
  return schema;
}

export const rupees = { type: Number, min: 0, validate: Number.isInteger, default: 0 };