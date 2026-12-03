import type { Request, Response } from 'express';
import { sendError } from '../services/http.error.ts';
import { AuditoriumService } from '../services/auditorium.service.ts';

export class AuditoriumController {
  private auditoriumService: AuditoriumService;

  constructor() {
    this.auditoriumService = new AuditoriumService();
  }

  public create = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, capacity } = req.body;
      const auditorium = await this.auditoriumService.create({ name, capacity });
      res.status(201).json({
        success: true,
        message: 'Auditorium created successfully',
        data: auditorium,
      });
    } catch (error) {
      sendError(res, error);
    }
  };

  public getAll = async (_req: Request, res: Response): Promise<void> => {
    try {
      const auditoriums = await this.auditoriumService.findAll();
      res.status(200).json({
        success: true,
        message: 'Auditoriums retrieved successfully',
        total: auditoriums.length,
        data: auditoriums,
      });
    } catch (error) {
      sendError(res, error);
    }
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const auditorium = await this.auditoriumService.findById(
        Number(req.params.id),
      );
      if (!auditorium) {
        res
          .status(404)
          .json({ success: false, message: 'Auditorium not found' });
        return;
      }
      res.status(200).json({
        success: true,
        message: 'Auditorium retrieved successfully',
        data: auditorium,
      });
    } catch (error) {
      sendError(res, error);
    }
  };

  public update = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, capacity } = req.body;
      const result = await this.auditoriumService.update(
        Number(req.params.id),
        { name, capacity },
      );
      if (!result) {
        res
          .status(404)
          .json({ success: false, message: 'Auditorium not found' });
        return;
      }
      res.status(200).json({
        success: true,
        message: 'Auditorium updated successfully',
        layoutMatchesCapacity: result.layoutMatchesCapacity,
        data: result.auditorium,
      });
    } catch (error) {
      sendError(res, error);
    }
  };

  public remove = async (req: Request, res: Response): Promise<void> => {
    try {
      const deleted = await this.auditoriumService.delete(Number(req.params.id));
      if (!deleted) {
        res
          .status(404)
          .json({ success: false, message: 'Auditorium not found' });
        return;
      }
      res.status(204).send();
    } catch (error) {
      sendError(res, error);
    }
  };
}