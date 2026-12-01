import { Router } from 'express';
import { userController } from './auth.controller';
import auth from '../../middleware/auth.middleware';
import { USER_ROLE } from '../../types/auth.type';

const router = Router();

router.post('/signup', userController.createUser);
router.post('/login', userController.loginUser);
router.get('/user', auth(USER_ROLE.organizer), userController.getUser);

export const userRoute = router;
