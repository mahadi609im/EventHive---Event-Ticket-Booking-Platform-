import type { Application, Request, Response } from 'express';

import express from 'express';
import cors from 'cors';

import { userRoute } from './modules/auth/auth.route';
import globalErrorHnadler from './middleware/error.middleware';
import { eventRoute } from './modules/event/event.route';
import { bookingRoute } from './modules/booking/booking.route';

const app: Application = express();
const corsOptions = {
  origin: ['http://localhost:3000', 'http://localhost:5000'],
  credentials: true,
};
app.use(cors(corsOptions));
app.use(express.json());

app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'EventHive API is running',
  });
});

app.use('/api/v1/auth', userRoute);
app.use('/api/v1/events', eventRoute);
app.use('/api/v1/bookings', bookingRoute);

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Global Error Handling Middleware
app.use(globalErrorHnadler);

export default app;
