import { mailer } from '../config/mailer.js';
import { env, isProd } from '../config/env.js';

async function send({ to, subject, html }) {
  // SMTP set nahi to development mein console par dikha do
  if (!env.SMTP_USER) {
    console.log(`\n[EMAIL to ${to}] ${subject}\n${html.replace(/<[^>]+>/g, ' ')}\n`);
    return;
  }
  await mailer.sendMail({ from: env.MAIL_FROM, to, subject, html });
}

export const sendVerificationCode = (to, name, code) =>
  send({
    to,
    subject: 'Verify your email - StoresReviewer',
    html: `<p>Hi ${name},</p><p>Your verification code is <b style="font-size:20px">${code}</b>.</p><p>It is valid for 15 minutes.</p>`,
  });

export const sendResetLink = (to, name, token) => {
  const link = `${env.CLIENT_URL.split(',')[0]}/reset-password?token=${token}`;
  return send({
    to,
    subject: 'Reset your password - StoresReviewer',
    html: `<p>Hi ${name},</p><p>Reset your password: <a href="${link}">${link}</a></p><p>Valid for 30 minutes. Ignore this email if you did not request it.</p>`,
  });
};