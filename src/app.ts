import type { Application, Request, Response } from 'express';

import express from 'express';

const app: Application = express();
import { userRoute } from './modules/auth/auth.route';

app.use(express.json());

app.use('/api/v1/auth', userRoute);

app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'This is root route',
    author: 'Mahadi H. Milon',
  });
});

export default app;
