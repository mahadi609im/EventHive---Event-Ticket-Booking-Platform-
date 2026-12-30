import type { NextFunction, Request, Response } from 'express';

interface IAppError extends Error {
  statusCode?: number;
  code?: string;
}

const globalErrorHnadler = (
  err: IAppError,
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err?.stack ?? err); // Log the error

  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload',
    });
  }

  if (err?.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'Duplicate record exists',
    });
  }

  if (err?.code === '22P02') {
    return res.status(400).json({
      success: false,
      message: 'Invalid input syntax',
    });
  }

  if (err?.code === '23503') {
    return res.status(400).json({
      success: false,
      message: 'Invalid reference ID',
    });
  }

  const statusCode = err?.statusCode ?? 500;
  const message =
    statusCode === 500 ? 'Internal Server Error' : err?.message || 'Error';

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

export default globalErrorHnadler;
