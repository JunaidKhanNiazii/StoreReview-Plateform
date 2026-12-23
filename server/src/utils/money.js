export function toInt(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || !Number.isInteger(n)) {
    throw new Error('Amount must be a whole number');
  }
  return n;
}

export function assertPositive(value) {
  const n = toInt(value);
  if (n <= 0) throw new Error('Amount must be greater than 0');
  return n;
}