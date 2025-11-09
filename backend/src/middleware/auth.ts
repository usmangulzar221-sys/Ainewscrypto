import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User';

export interface AuthRequest extends Request {
  user?: IUser;
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret') as { userId: string };
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

export const checkSubscription = (req: AuthRequest, res: Response, next: NextFunction) => {
  const user = req.user;
  
  if (!user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  // Check if trial has expired
  if (user.subscriptionTier === 'trial' && user.trialExpiresAt && user.trialExpiresAt < new Date()) {
    return res.status(403).json({ error: 'Trial period has expired. Please upgrade to continue.' });
  }

  // Check if paid subscription has expired
  if (user.subscriptionTier === 'paid' && user.subscriptionExpiresAt && user.subscriptionExpiresAt < new Date()) {
    return res.status(403).json({ error: 'Subscription has expired. Please renew to continue.' });
  }

  // Check daily analysis limit for free users
  if (user.subscriptionTier === 'free' && user.analysisCount >= user.maxAnalysisPerDay) {
    return res.status(403).json({ error: 'Daily analysis limit reached. Please upgrade for unlimited access.' });
  }

  next();
};
