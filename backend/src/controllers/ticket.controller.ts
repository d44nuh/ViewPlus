import type { Request, Response } from 'express';
import { ResponseTicketDTO } from '../dtos/tickets/ResponseTicketDto.ts';
import { sendError } from '../services/http.error.ts';
import { ticketService } from '../services/ticket.service.ts';

// Tickets are no longer created here: the confirmed payment issues them (US-05)
export class TicketController {
  // GET /api/tickets/mine
  public getMyTickets = async (req: Request, res: Response): Promise<void> => {
    try {
      const tickets = await ticketService.findByUser(req.user!.id);
      res.status(200).json({
        success: true,
        total: tickets.length,
        data: tickets.map((ticket) => ResponseTicketDTO.create(ticket)),
      });
    } catch (error) {
      sendError(res, error);
    }
  };

  // GET /api/tickets/reservation/:reservationId
  public getByReservation = async (req: Request, res: Response): Promise<void> => {
    try {
      const ticket = await ticketService.getOrIssueForReservation(
        Number(req.params.reservationId),
        req.user!,
      );
      res.status(200).json({ success: true, data: ResponseTicketDTO.create(ticket) });
    } catch (error) {
      sendError(res, error);
    }
  };

  // GET /api/tickets/:bookingId
  public getTicketByBooking = async (req: Request, res: Response): Promise<void> => {
    try {
      const ticket = await ticketService.findByBookingId(String(req.params.bookingId), req.user!);
      res.status(200).json({ success: true, data: ResponseTicketDTO.create(ticket) });
    } catch (error) {
      sendError(res, error);
    }
  };

  // POST /api/tickets/:bookingId/resend-email
  public resendEmail = async (req: Request, res: Response): Promise<void> => {
    try {
      const ticket = await ticketService.findByBookingId(String(req.params.bookingId), req.user!);
      const sent = await ticketService.sendEmail(ticket);
      if (!sent) {
        res.status(503).json({ success: false, message: 'Email service is not available' });
        return;
      }
      res.status(200).json({ success: true, message: 'Ticket email sent' });
    } catch (error) {
      sendError(res, error);
    }
  };

  // POST /api/tickets/validate (administrator / entrance staff)
  public validateTicket = async (req: Request, res: Response): Promise<void> => {
    try {
      const ticket = await ticketService.validateQr(req.body.qrCode);
      res.status(200).json({
        success: true,
        message: 'ticket validated for theater admission',
        data: ResponseTicketDTO.create(ticket),
      });
    } catch (error) {
      sendError(res, error);
    }
  };
}

export const ticketController = new TicketController();
