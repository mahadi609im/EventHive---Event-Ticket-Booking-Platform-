import type { NextFunction, Request, Response } from 'express';
import { eventService } from './event.service';
import type {
  ICreateEventPayload,
  IUpdatedPayload,
} from '../../types/event.type';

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
    const search =
      typeof req.query.search === 'string' ? req.query.search : undefined;
    const result = await eventService.getEventIntoDB(search);

    res.status(200).json({
      success: true,
      message: 'Events retrieved successfully',
      data: result.rows,
    });
  } catch (error: any) {
    next(error);
  }
};

const getSingleEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const eventId = Number(id);

    if (isNaN(eventId) || eventId < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID',
      });
    }

    const result = await eventService.getSingleEventIntoDB(id as string);

    if (result.status === 'NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Event retrieved successfully',
      data: result.data,
    });
  } catch (error: any) {
    next(error);
  }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const eventId = Number(id);

    if (isNaN(eventId) || eventId < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID',
      });
    }

    const body = req.body ?? {};
    const updatableFields = [
      'title',
      'description',
      'category',
      'date',
      'location',
      'total_seats',
      'price',
    ] as const;

    const hasUpdatableFields = updatableFields.some(
      field => body[field] !== undefined,
    );

    if (!hasUpdatableFields) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
      });
    }

    const payload: IUpdatedPayload = {
      ...body,
    };

    const result = await eventService.updateEventsIntoDB(
      payload,
      id as string,
      req.user!.id,
    );

    if (result.status === 'NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    if (result.status === 'FORBIDDEN') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden',
      });
    }

    if (result.status === 'INVALID_SEATS') {
      return res.status(400).json({
        success: false,
        message: 'total_seats cannot be less than already booked tickets',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: result.data,
    });
  } catch (error: any) {
    next(error);
  }
};

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const eventId = Number(id);

    if (isNaN(eventId) || eventId < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID',
      });
    }

    const result = await eventService.deleteEventsIntoDB(
      id as string,
      req.user!.id,
    );

    if (result.status === 'NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    if (result.status === 'FORBIDDEN') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden',
      });
    }

    if (result.status === 'HAS_CONFIRMED_BOOKINGS') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete event with confirmed bookings',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
      data: null,
    });
  } catch (error: any) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getEvent,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
