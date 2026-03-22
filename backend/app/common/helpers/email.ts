import nodemailer from 'nodemailer';
import { getResetPasswordTemplate } from '../template/reset-password.template';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false, 
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendResetEmail(to: string, resetLink: string) {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: 'Password Reset Request - CloudVault',
    text: `Click the link to reset your password: ${resetLink} \n\nIf you did not request this, please ignore this email.`,
    html: getResetPasswordTemplate(resetLink),
  });
}
