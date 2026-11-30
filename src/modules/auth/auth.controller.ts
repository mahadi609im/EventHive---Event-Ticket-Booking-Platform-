import type { Request, Response } from 'express';
import { userService } from './auth.service';

const createUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
      });
    }

    if (role !== undefined && role !== 'attendee' && role !== 'organizer') {
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
      });
    }

    const result = await userService.createUserIntoDB(req.body);

    delete result.rows[0].password;

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result.rows[0],
    });
  } catch (error: any) {
    if (error.code === '23505') {
      res.status(409).json({
        success: false,
        message: 'Email already registered',
        error: error,
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error',
      error: error,
    });
  }
};

export const userController = {
  createUser,
};
