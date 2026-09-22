import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { logger } from '../lib/logger';
import { NotAuthorizedError } from '../errors';

interface UserPayload {
  user_id: string;
  user_info: {
    email?: string;
    phone_number?: string;
    country_code?: string;
  };
}

declare global {
  namespace Express {
    interface Request {
      currentUser?: UserPayload;
    }
  }
}

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.headers?.authorization) {
    throw new NotAuthorizedError();
  }
  try {
    const token = req.headers.authorization!.split(' ')[1];
    req.currentUser = jwt.verify(token, process.env.JWT_KEY!) as UserPayload;
  } catch (err) {
    logger.error(`message: ${err}`);
    throw new NotAuthorizedError('Invalid token');
  }

  next();
};
