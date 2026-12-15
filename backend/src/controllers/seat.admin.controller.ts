import type { Request, Response } from 'express';
import { sendError } from '../services/http.error.ts';
import { SeatService } from '../services/seat.service.ts';

export class SeatAdminController {
  private seatService: SeatService;

  constructor() {
    this.seatService = new SeatService();
  }

  public createLayout = async (req: Request, res: Response): Promise<void> => {
    try {
      const { rows, seatsPerRow, accessibleSeats, disabledSeats } = req.body;
      const seats = await this.seatService.createLayout(Number(req.params.id), {
        rows,
        seatsPerRow,
        accessibleSeats,
        disabledSeats,
      });
      res.status(201).json({
        success: true,
        message: 'Seat layout created successfully',
        total: seats.length,
        data: seats,
      });
    } catch (error) {
      sendError(res, error);
    }
  };

  public getLayout = async (req: Request, res: Response): Promise<void> => {
    try {
      const seats = await this.seatService.findByAuditorium(Number(req.params.id));
      res.status(200).json({
        success: true,
        message: 'Seat layout retrieved successfully',
        total: seats.length,
        data: seats,
      });
    } catch (error) {
      sendError(res, error);
    }
  };

}
