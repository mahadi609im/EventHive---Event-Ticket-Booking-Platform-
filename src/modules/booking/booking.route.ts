import { Router } from 'express';
import auth from '../../middleware/auth.middleware';
import { bookingController } from './booking.controller';

const router = Router();

router.post(
  '/',
  auth('attendee', 'organizer'),
  bookingController.createBookings,
);
router.get('/', auth('attendee', 'organizer'), bookingController.getBookings);
router.patch(
  '/:id/cancel',
  auth('attendee', 'organizer'),
  bookingController.cancelBookings,
);

export const bookingRoute = router;
