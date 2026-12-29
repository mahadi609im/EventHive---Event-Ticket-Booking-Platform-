import type { Application, Request, Response } from 'express';

import express from 'express';
import cors from 'cors';

const app: Application = express();
import { userRoute } from './modules/auth/auth.route';
import globalErrorHnadler from './middleware/error.middleware';
import { eventRoute } from './modules/event/event.route';
import { pool } from './config/db';
import { bookingRoute } from './modules/booking/booking.route';

app.use(express.json());
var corsOptions = {
  origin: 'http://localhost:5000/',
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

app.use('/api/v1/auth', userRoute);
app.use('/api/v1/events', eventRoute);
app.use('/api/v1/bookings', bookingRoute);

app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'This is root route',
    author: 'Mahadi H. Milon',
  });
});

// Global Error Handling Middleware
app.use(globalErrorHnadler);

export default app;
