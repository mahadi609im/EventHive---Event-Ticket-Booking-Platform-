import { type NextFunction, type Request, type Response } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config/env';
import type { IDecodedToken, Role } from '../types/auth.type';

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const token = authHeader.slice(7).trim();

      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      if (!config.jwt_secret) {
        return res.status(500).json({
          success: false,
          message: 'Internal Server Error',
        });
      }

      const decoded = jwt.verify(
        token,
        config.jwt_secret as jwt.Secret,
      ) as unknown as IDecodedToken;

      if (!decoded?.id || !decoded?.role) {
        return res.status(401).json({
          success: false,
          message: 'Invalid token payload',
        });
      }

      req.user = { id: decoded.id, role: decoded.role };

      if (roles.length && !roles.includes(decoded.role)) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden',
        });
      }

      return next();
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        return res.status(401).json({
          success: false,
          message: 'Token has expired',
        });
      }

      if (error instanceof jwt.JsonWebTokenError) {
        return res.status(401).json({
          success: false,
          message: 'Invalid token',
        });
      }

      return next(error);
    }
  };
};

export default auth;
