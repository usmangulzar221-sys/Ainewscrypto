import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import Activity from '../models/Activity';

export const logActivity = (action: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (req.user) {
        await Activity.create({
          userId: req.user._id,
          action,
          details: `${req.method} ${req.originalUrl}`,
          ipAddress: req.ip,
          userAgent: req.get('user-agent')
        });
      }
    } catch (error) {
      console.error('Error logging activity:', error);
    }
    next();
  };
};
