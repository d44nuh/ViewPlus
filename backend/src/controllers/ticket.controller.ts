import type { Request, Response } from "express";
import crypto from "crypto";
import { Ticket } from "../models/index.ts";
import { CreateTicketDTO } from "../dtos/tickets/CreateTicketDto.ts";
import { ResponseTicketDTO } from "../dtos/tickets/ResponseTicketDto.ts";
import { buildEncryptedQrToken, generateQrDataUrl } from "../utils/qr.util.ts";
import { sendTicketEmail } from "../utils/ticketEmail.util.ts";

export class TicketController {
  public async generateTicket(req: Request, res: Response) {
    try {
      const dto = CreateTicketDTO.create(req.body);

      if (dto.paymentStatus !== "COMPLETED") {
        return res.status(400).json({
          message: "ticket can only be generated for COMPLETED payments",
        });
      }

      const existing = await Ticket.findOne({
        where: { transactionId: dto.transactionId },
      });

      if (existing) {
        return res.status(200).json({
          message: "digital ticket already generated",
          ticket: ResponseTicketDTO.create(existing),
        });
      }

      const qrCode = buildEncryptedQrToken({
        bookingId: dto.bookingId,
        showtime: dto.showtime,
        seats: dto.seats,
        nonce: crypto.randomUUID(),
      });
      const qrImage = await generateQrDataUrl(qrCode);

      const ticket = await Ticket.create({
        transactionId: dto.transactionId,
        bookingId: dto.bookingId,
        customerEmail: dto.customerEmail,
        movieTitle: dto.movieTitle,
        auditorium: dto.auditorium,
        date: dto.date,
        showtime: dto.showtime,
        seats: dto.seats,
        qrCode,
        qrImage,
        status: "ISSUED",
        usedAt: null,
      });

      await sendTicketEmail({
        to: dto.customerEmail,
        bookingId: dto.bookingId,
        movieTitle: dto.movieTitle,
        auditorium: dto.auditorium,
        date: dto.date,
        showtime: dto.showtime,
        seats: dto.seats,
        qrImage,
      });

      return res.status(201).json({
        message: "digital ticket generated",
        ticket: ResponseTicketDTO.create(ticket),
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes("required")) {
        return res.status(400).json({ message: error.message });
      }
      return res.status(500).json({ message: "internal server error" });
    }
  }

  public async getTicketByBooking(req: Request, res: Response) {
    try {
      const { bookingId } = req.params;
      const ticket = await Ticket.findOne({ where: { bookingId } });

      if (!ticket) {
        return res.status(404).json({ message: "ticket not found" });
      }

      return res.status(200).json({
        ticket: ResponseTicketDTO.create(ticket),
      });
    } catch (error) {
      return res.status(500).json({ message: "internal server error" });
    }
  }

  public async validateTicket(req: Request, res: Response) {
    try {
      const { qrCode } = req.body as { qrCode?: string };
      if (!qrCode || typeof qrCode !== "string") {
        return res.status(400).json({ message: "qrCode is required" });
      }

      const ticket = await Ticket.findOne({ where: { qrCode } });
      if (!ticket) {
        return res.status(404).json({ message: "invalid ticket QR code" });
      }

      if (ticket.status === "USED") {
        return res.status(409).json({
          message: "ticket QR code has already been used",
          usedAt: ticket.usedAt,
        });
      }

      ticket.status = "USED";
      ticket.usedAt = new Date();
      await ticket.save();

      return res.status(200).json({
        message: "ticket validated for theater admission",
        ticket: ResponseTicketDTO.create(ticket),
      });
    } catch (error) {
      return res.status(500).json({ message: "internal server error" });
    }
  }
}