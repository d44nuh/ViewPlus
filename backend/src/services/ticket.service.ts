import crypto from 'crypto';
import { Op } from 'sequelize';
import {
  Auditorium,
  Movie,
  Payment,
  Reservation,
  Showtime,
  Ticket,
  User,
} from '../models/index.ts';
import { ROLES } from '../models/user.model.ts';
import type { AuthenticatedUser } from '../middlewares/auth.middleware.ts';
import { buildEncryptedQrToken, decryptQrToken, generateQrDataUrl } from '../utils/qr.util.ts';
import { sendTicketEmail } from '../utils/ticketEmail.util.ts';
import { HttpError } from './http.error.ts';

const pad = (value: number) => String(value).padStart(2, '0');

// Date and time in the server time zone (TZ in .env, e.g. America/Mexico_City)
export function formatShowtime(date: Date): { date: string; time: string } {
  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}

export function buildBookingId(reservationId: number): string {
  return `VP-${String(reservationId).padStart(6, '0')}`;
}

export class TicketService {
  /**
   * Issues the ticket of a PAID reservation (called by US-05 when the payment is confirmed).
   * Before, tickets were created through a public POST /tickets and sending
   * paymentStatus "COMPLETED" was enough to get a valid ticket without paying.
   * It is idempotent: if the ticket already exists, it is returned.
   */
  public async issueForReservation(reservationId: number): Promise<Ticket> {
    const existing = await Ticket.findOne({ where: { reservationId } });
    if (existing) {
      return existing;
    }

    const reservation = await Reservation.findByPk(reservationId);
    if (!reservation || reservation.status !== 'CONFIRMED') {
      throw new HttpError(409, 'Ticket can only be generated for paid reservations');
    }

    const [payment, user, showtime] = await Promise.all([
      Payment.findOne({ where: { reservationId, status: 'SUCCEEDED' } }),
      User.findByPk(reservation.userId),
      Showtime.findByPk(reservation.showtimeId),
    ]);
    if (!payment || !user || !showtime) {
      throw new HttpError(409, 'Reservation data is incomplete');
    }
    const [movie, auditorium] = await Promise.all([
      Movie.findByPk(showtime.movieId),
      Auditorium.findByPk(showtime.auditoriumId),
    ]);
    if (!movie || !auditorium) {
      throw new HttpError(409, 'Reservation data is incomplete');
    }

    const bookingId = buildBookingId(reservation.id);
    const { date, time } = formatShowtime(showtime.startTime);
    const qrCode = buildEncryptedQrToken({
      bookingId,
      showtime: showtime.startTime.toISOString(),
      seats: reservation.seatIds,
      nonce: crypto.randomUUID(),
    });
    const qrImage = await generateQrDataUrl(qrCode);

    let ticket: Ticket;
    try {
      ticket = await Ticket.create({
        reservationId: reservation.id,
        userId: user.id,
        transactionId: payment.stripePaymentIntentId,
        bookingId,
        customerEmail: user.email,
        movieTitle: movie.title,
        auditorium: auditorium.name,
        date,
        showtime: time,
        seats: reservation.seatIds,
        qrCode,
        qrImage,
      });
    } catch (error: any) {
      // Confirmation and webhook at the same time: the other one already created it
      if (error?.name === 'SequelizeUniqueConstraintError') {
        const created = await Ticket.findOne({ where: { reservationId } });
        if (created) return created;
      }
      throw error;
    }

    await this.sendEmail(ticket);
    return ticket;
  }

  // An email failure must not break the purchase: it is logged and can be resent
  public async sendEmail(ticket: Ticket): Promise<boolean> {
    try {
      const sent = await sendTicketEmail({
        to: ticket.customerEmail,
        bookingId: ticket.bookingId,
        movieTitle: ticket.movieTitle,
        auditorium: ticket.auditorium,
        date: ticket.date,
        showtime: ticket.showtime,
        seats: ticket.seats,
        qrImage: ticket.qrImage,
      });
      if (sent) {
        await ticket.update({ emailSentAt: new Date() });
      }
      return sent;
    } catch (error) {
      console.error(`[Ticket] Could not send email for ${ticket.bookingId}:`, error);
      return false;
    }
  }

  public async findByBookingId(bookingId: string, requester: AuthenticatedUser): Promise<Ticket> {
    const ticket = await Ticket.findOne({ where: { bookingId } });
    // 404 for other users' tickets too: their existence is not revealed
    if (!ticket || (ticket.userId !== requester.id && requester.role !== ROLES.ADMINISTRATOR)) {
      throw new HttpError(404, 'ticket not found');
    }
    return ticket;
  }

  // If issuing failed during payment (e.g. a temporary error), it is retried here
  public async getOrIssueForReservation(
    reservationId: number,
    requester: AuthenticatedUser,
  ): Promise<Ticket> {
    const reservation = await Reservation.findByPk(reservationId);
    if (
      !reservation ||
      (reservation.userId !== requester.id && requester.role !== ROLES.ADMINISTRATOR)
    ) {
      throw new HttpError(404, 'reservation not found');
    }
    return this.issueForReservation(reservation.id);
  }

  public async findByUser(userId: number): Promise<Ticket[]> {
    return Ticket.findAll({ where: { userId }, order: [['createdAt', 'DESC']] });
  }

  // Validation at the auditorium entrance (staff / administrator only)
  public async validateQr(qrCode: string): Promise<Ticket> {
    // The signature is checked first: a tampered QR never reaches the database
    if (!decryptQrToken(qrCode)) {
      throw new HttpError(404, 'invalid ticket QR code');
    }

    const ticket = await Ticket.findOne({ where: { qrCode } });
    if (!ticket) {
      throw new HttpError(404, 'invalid ticket QR code');
    }
    if (ticket.status === 'USED') {
      throw new HttpError(409, `ticket QR code has already been used at ${ticket.usedAt?.toISOString()}`);
    }

    const reservation = await Reservation.findByPk(ticket.reservationId);
    const showtime = reservation ? await Showtime.findByPk(reservation.showtimeId) : null;
    if (showtime && showtime.endTime <= new Date()) {
      throw new HttpError(410, 'ticket has expired: the showtime already ended');
    }

    // Conditional update: if two scanners read it at the same time, only one wins
    const [updated] = await Ticket.update(
      { status: 'USED', usedAt: new Date() },
      { where: { id: ticket.id, status: { [Op.eq]: 'ISSUED' } } },
    );
    if (updated === 0) {
      throw new HttpError(409, 'ticket QR code has already been used');
    }
    return ticket.reload();
  }
}

export const ticketService = new TicketService();
