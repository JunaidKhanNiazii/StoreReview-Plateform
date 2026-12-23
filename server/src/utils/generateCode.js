import crypto from 'crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 0/O, 1/I jaise confusing nahi

export function generateCode(length = 8) {
  const bytes = crypto.randomBytes(length);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

export const generateReferralCode = () => generateCode(8);
export const generateTicketNo = () => `SR-${Date.now().toString().slice(-6)}`;
export const generateTempPassword = () => generateCode(10);