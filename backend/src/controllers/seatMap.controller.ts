import type { Request, Response } from 'express';
import { sendError } from '../services/http.error.ts';
import { SeatMapService } from '../services/seatMap.service.ts';

export class SeatMapController {
  private seatMapService: SeatMapService;

  constructor(seatMapService: SeatMapService = new SeatMapService()) {
    this.seatMapService = seatMapService;
  }

  public getSeatMap = async (req: Request, res: Response): Promise<void> => {
    try {
      const seatMap = await this.seatMapService.getSeatMap(Number(req.params.id), req.user?.id);
      res.status(200).json({
        success: true,
        message: 'Seat map retrieved successfully',
        data: seatMap,
      });
    } catch (error) {
      sendError(res, error);
    }
  };
}
