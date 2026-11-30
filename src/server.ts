import type { Application, Request, Response } from 'express';

const express = require('express');
const app: Application = express();
import config from './config/env';
import { pool } from './config/db';

app.use(express.json());
const port = config.port;

const initDB = async () => {
  try {
    await pool.query('SELECT 1');

    console.log('Database Connected!!');
  } catch (error) {
    console.log(error);
  }
};

initDB();

app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'This is root route',
    author: 'Mahadi H. Milon',
  });
});

app.post('/', async (req: Request, res: Response) => {
  const body = req.body;

  res.status(200).json({
    success: true,
    message: 'Created!!',
    data: body,
  });
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
