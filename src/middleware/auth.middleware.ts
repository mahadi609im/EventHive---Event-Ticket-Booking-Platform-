import { type NextFunction, type Request, type Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from '../config/env';
import type { IDecodedToken, Role } from '../types/auth.type';

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const token = authHeader.startsWith('Bearer ')
        ? authHeader.split(' ')[1]
        : authHeader;

      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const decoded = jwt.verify(
        token as string,
        config.jwt_secret,
      ) as IDecodedToken;

      console.log(decoded);

      req.user = { id: decoded.id, role: decoded.role };

      if (roles.length && !roles.includes(decoded.role)) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden',
        });
      }

      return next();
    } catch (error) {
      res
        .status(401)
        .json({ success: false, message: 'Invalid or expired token' });
    }
  };
};

export default auth;
