import nodemailer from 'nodemailer';
import { prisma } from './prisma';
import { ApiError } from './http';

export interface MailInput {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

/**
 * Build a nodemailer transport from the company's stored SMTP settings.
 * SMTP credentials are configured by an admin (see settings routes); any
 * feature that sends mail resolves them here, scoped to the company.
 */
async function getCompanyTransport(companyId: string) {
  const s = await prisma.smtpSettings.findUnique({ where: { companyId } });
  if (!s) {
    throw new ApiError(400, 'Email is not configured. Ask an admin to set up SMTP in Settings.');
  }
  const transport = nodemailer.createTransport({
    host: s.host,
    port: s.port,
    secure: s.secure,
    auth: { user: s.username, pass: s.password },
  });
  const from = s.fromName ? `${s.fromName} <${s.fromEmail}>` : s.fromEmail;
  return { transport, from };
}

export async function sendCompanyMail(companyId: string, mail: MailInput) {
  const { transport, from } = await getCompanyTransport(companyId);
  try {
    await transport.sendMail({ from, to: mail.to, subject: mail.subject, text: mail.text, html: mail.html });
  } catch (e: any) {
    throw new ApiError(502, `Failed to send email: ${e?.message || 'SMTP error'}`);
  }
}
