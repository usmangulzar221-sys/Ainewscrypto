import express, { Response } from 'express';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';
import { logActivity } from '../middleware/activity';
import User from '../models/User';
import Analysis from '../models/Analysis';
import Activity from '../models/Activity';

const router = express.Router();

// Get all users
router.get(
  '/users',
  authenticate,
  requireAdmin,
  logActivity('ADMIN_VIEWED_USERS'),
  async (req: AuthRequest, res: Response) => {
    try {
      const users = await User.find()
        .select('-password')
        .sort({ createdAt: -1 });

      res.json({ users });
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ error: 'Server error fetching users' });
    }
  }
);

// Get user details
router.get(
  '/users/:id',
  authenticate,
  requireAdmin,
  logActivity('ADMIN_VIEWED_USER_DETAILS'),
  async (req: AuthRequest, res: Response) => {
    try {
      const user = await User.findById(req.params.id).select('-password');
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const analysisCount = await Analysis.countDocuments({ userId: user._id });
      const recentActivities = await Activity.find({ userId: user._id })
        .sort({ timestamp: -1 })
        .limit(20);

      res.json({
        user,
        stats: {
          totalAnalyses: analysisCount,
          recentActivities
        }
      });
    } catch (error) {
      console.error('Error fetching user details:', error);
      res.status(500).json({ error: 'Server error fetching user details' });
    }
  }
);

// Update user subscription
router.patch(
  '/users/:id/subscription',
  authenticate,
  requireAdmin,
  logActivity('ADMIN_UPDATED_SUBSCRIPTION'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { subscriptionTier, trialDays, subscriptionDays } = req.body;

      const updateData: any = { subscriptionTier };

      if (subscriptionTier === 'trial' && trialDays) {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + parseInt(trialDays));
        updateData.trialExpiresAt = expiresAt;
      }

      if (subscriptionTier === 'paid' && subscriptionDays) {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + parseInt(subscriptionDays));
        updateData.subscriptionExpiresAt = expiresAt;
      }

      if (subscriptionTier === 'paid') {
        updateData.maxAnalysisPerDay = 999;
      } else if (subscriptionTier === 'trial') {
        updateData.maxAnalysisPerDay = 10;
      } else {
        updateData.maxAnalysisPerDay = 3;
      }

      const user = await User.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true }
      ).select('-password');

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        message: 'Subscription updated successfully',
        user
      });
    } catch (error) {
      console.error('Error updating subscription:', error);
      res.status(500).json({ error: 'Server error updating subscription' });
    }
  }
);

// Get all activities
router.get(
  '/activities',
  authenticate,
  requireAdmin,
  logActivity('ADMIN_VIEWED_ACTIVITIES'),
  async (req: AuthRequest, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const skip = (page - 1) * limit;

      const activities = await Activity.find()
        .populate('userId', 'username email')
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Activity.countDocuments();

      res.json({
        activities,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error fetching activities:', error);
      res.status(500).json({ error: 'Server error fetching activities' });
    }
  }
);

// Get dashboard statistics
router.get(
  '/stats',
  authenticate,
  requireAdmin,
  logActivity('ADMIN_VIEWED_STATS'),
  async (req: AuthRequest, res: Response) => {
    try {
      const totalUsers = await User.countDocuments();
      const freeUsers = await User.countDocuments({ subscriptionTier: 'free' });
      const trialUsers = await User.countDocuments({ subscriptionTier: 'trial' });
      const paidUsers = await User.countDocuments({ subscriptionTier: 'paid' });
      const totalAnalyses = await Analysis.countDocuments();

      // Recent registrations (last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const recentRegistrations = await User.countDocuments({
        createdAt: { $gte: sevenDaysAgo }
      });

      // Recent analyses (last 7 days)
      const recentAnalyses = await Analysis.countDocuments({
        createdAt: { $gte: sevenDaysAgo }
      });

      res.json({
        stats: {
          totalUsers,
          freeUsers,
          trialUsers,
          paidUsers,
          totalAnalyses,
          recentRegistrations,
          recentAnalyses
        }
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({ error: 'Server error fetching stats' });
    }
  }
);

// Delete user (admin only)
router.delete(
  '/users/:id',
  authenticate,
  requireAdmin,
  logActivity('ADMIN_DELETED_USER'),
  async (req: AuthRequest, res: Response) => {
    try {
      const user = await User.findByIdAndDelete(req.params.id);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Delete user's analyses and activities
      await Analysis.deleteMany({ userId: user._id });
      await Activity.deleteMany({ userId: user._id });

      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ error: 'Server error deleting user' });
    }
  }
);

export default router;
