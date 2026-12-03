import { Router } from "express";
import { TicketController } from "../controllers/ticket.controller.ts";
import {
  generateTicketValidator,
  validateQrValidator,
} from "../validators/ticket.validator.ts";
import { validate } from "../middlewares/validateData.ts";

export class TicketRoutes {
  static get router(): Router {
    const router = Router();
    const ticketController = new TicketController();

    router.post(
      "/",
      generateTicketValidator,
      validate,
      ticketController.generateTicket
    );
    router.get("/:bookingId", ticketController.getTicketByBooking);
    router.post(
      "/validate",
      validateQrValidator,
      validate,
      ticketController.validateTicket
    );

    return router;
  }
}