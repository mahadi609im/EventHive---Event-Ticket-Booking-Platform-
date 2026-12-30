import { Router } from 'express';
import auth from '../../middleware/auth.middleware';
import { bookingController } from './booking.controller';
import { USER_ROLE } from '../../types/auth.type';

const router = Router();

router.post(
  '/',
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.createBookings,
);
router.get(
  '/',
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.getBookings,
);
router.patch(
  '/:id/cancel',
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.cancelBookings,
);

export const bookingRoute = router;
