import type { NextFunction, Request, Response } from 'express';
import { eventService } from './event.service';
import type { ICreateEventPayload } from '../../types/event.type';

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, category, date, location, total_seats, price } =
      req.body;

    if (
      !title ||
      !description ||
      !category ||
      !date ||
      !location ||
      typeof total_seats !== 'number' ||
      total_seats <= 0 ||
      typeof price !== 'number' ||
      price < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
      });
    }

    const payload: ICreateEventPayload = {
      ...req.body,
      organizer_id: req.user!.id,
    };
    const result = await eventService.createEventIntoDB(payload);

    console.log(req.user);

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: result.rows[0],
    });
  } catch (error) {
    return next(error);
  }
};

const getEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await eventService.getEventIntoDB();

    res.status(200).json({
      success: true,
      message: 'All users get',
      data: result.rows,
    });
  } catch (error: any) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getEvent,
};
