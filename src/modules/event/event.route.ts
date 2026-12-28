import { Router } from 'express';
import { eventController } from './event.controller';
import auth from '../../middleware/auth.middleware';
import { USER_ROLE } from '../../types/auth.type';

const router = Router();

router.post('/', auth(USER_ROLE.organizer), eventController.createEvent);
router.get('/', eventController.getEvent);
router.get('/:id', eventController.getSingleEvent);
router.put('/:id', eventController.updateEvent);
router.delete('/:id', eventController.deleteEvent);

export const eventRoute = router;
