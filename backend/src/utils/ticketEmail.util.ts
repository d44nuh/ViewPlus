import nodemailer from 'nodemailer';
import { smtpConfig } from '../config/env.ts';

export interface TicketEmailData {
  to: string;
  bookingId: string;
  movieTitle: string;
  auditorium: string;
  date: string;
  showtime: string;
  seats: string[];
  qrImage: string;
}

export const isSmtpConfigured = Boolean(smtpConfig.host && smtpConfig.user && smtpConfig.pass);

// The movie title is written by the administrator: it is escaped to avoid injecting HTML
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Returns true if the email was sent; false if SMTP is not configured
export async function sendTicketEmail(data: TicketEmailData): Promise<boolean> {
  if (!isSmtpConfigured) {
    return false;
  }

  const base64Content = data.qrImage.includes(',') ? data.qrImage.split(',')[1] : data.qrImage;
  if (!base64Content) {
    throw new Error('Invalid QR image base64 content');
  }

  const transporter = nodemailer.createTransport({
    host: smtpConfig.host,
    port: smtpConfig.port,
    secure: smtpConfig.port === 465,
    auth: { user: smtpConfig.user, pass: smtpConfig.pass },
  });

  await transporter.sendMail({
    from: smtpConfig.from,
    to: data.to,
    subject: `Tu boleto digital ViewPlus - ${data.movieTitle}`,
    html: `
      <h2>Boleto Digital - ViewPlus</h2>
      <p><strong>Reserva / Booking ID:</strong> ${escapeHtml(data.bookingId)}</p>
      <p><strong>Película:</strong> ${escapeHtml(data.movieTitle)}</p>
      <p><strong>Sala:</strong> ${escapeHtml(data.auditorium)}</p>
      <p><strong>Fecha:</strong> ${escapeHtml(data.date)}</p>
      <p><strong>Horario:</strong> ${escapeHtml(data.showtime)}</p>
      <p><strong>Asientos:</strong> ${escapeHtml(data.seats.join(', '))}</p>
      <p>Presenta este código QR en el acceso a la sala:</p>
      <img src="cid:ticket-qr" alt="Código QR del boleto" />
    `,
    attachments: [
      {
        filename: `ticket-${data.bookingId}.png`,
        content: Buffer.from(base64Content, 'base64'),
        cid: 'ticket-qr',
      },
    ],
  });
  return true;
}
