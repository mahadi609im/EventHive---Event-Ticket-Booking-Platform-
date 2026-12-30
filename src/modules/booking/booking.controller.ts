import type { NextFunction, Request, Response } from 'express';
import type { ICreateBookingPayload } from './booking.interface';
import { bookingService } from './booking.service';

const createBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { event_id, tickets_booked } = req.body ?? {};

    if (
      typeof event_id !== 'number' ||
      event_id <= 0 ||
      typeof tickets_booked !== 'number' ||
      tickets_booked <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
      });
    }

    const payload: ICreateBookingPayload = {
      event_id,
      tickets_booked,
    };

    const userId = Number(req.user!.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const result = await bookingService.createBookingIntoDB(payload, userId);

    if (result.status === 'INVALID_SEATS') {
      return res.status(400).json({
        success: false,
        message: 'Tickets booked must be a positive integer',
      });
    }

    if (result.status === 'NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    if (result.status === 'FORBIDDEN') {
      return res.status(403).json({
        success: false,
        message: 'You cannot book your own event',
      });
    }

    if (result.status === 'EVENT_CANCELLED') {
      return res.status(400).json({
        success: false,
        message: 'Event is cancelled',
      });
    }

    if (result.status === 'EVENT_PASSED') {
      return res.status(400).json({
        success: false,
        message: 'Event has already passed',
      });
    }

    if (result.status === 'INSUFFICIENT_SEATS') {
      return res.status(400).json({
        success: false,
        message: 'Insufficient available seats',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Tickets booked successfully',
      data: result.data,
    });
  } catch (error) {
    return next(error);
  }
};

const getBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = Number(req.user!.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const result = await bookingService.getBookingIntoDB(userId);

    return res.status(200).json({
      success: true,
      message: 'Bookings retrieved successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

const cancelBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const bookingId = Number(id);

    if (isNaN(bookingId) || bookingId < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID',
      });
    }

    const userId = Number(req.user!.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const result = await bookingService.cancelBookingIntoDB(
      id as string,
      userId,
    );

    if (result.status === 'NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    if (result.status === 'FORBIDDEN') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden',
      });
    }

    if (result.status === 'ALREADY_CANCELLED') {
      return res.status(409).json({
        success: false,
        message: 'Booking already cancelled',
      });
    }

    if (result.status === 'EVENT_PASSED') {
      return res.status(400).json({
        success: false,
        message: 'Event has already passed',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: result.data,
    });
  } catch (error) {
    return next(error);
  }
};

export const bookingController = {
  createBookings,
  getBookings,
  cancelBookings,
};
