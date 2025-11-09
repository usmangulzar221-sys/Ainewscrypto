import express, { Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { logActivity } from '../middleware/activity';
import User from '../models/User';
import Stripe from 'stripe';

const router = express.Router();

// Initialize Stripe (will only work if API key is set)
let stripe: Stripe | null = null;
if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY !== 'sk_test_your_stripe_secret_key') {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2024-11-20.acacia'
  });
}

// Get subscription plans
router.get('/plans', (req, res: Response) => {
  res.json({
    plans: [
      {
        id: 'free',
        name: 'Free',
        price: 0,
        currency: 'USD',
        features: [
          '3 analyses per day',
          'Basic birth chart',
          'Daily predictions',
          'Health analysis with disclaimers'
        ],
        limitations: [
          'Limited to 3 analyses per day',
          'No advanced features'
        ]
      },
      {
        id: 'trial',
        name: 'Trial',
        price: 0,
        duration: '7 days',
        currency: 'USD',
        features: [
          '10 analyses per day',
          'Full birth chart analysis',
          'All prediction types',
          'Detailed health insights',
          'Palmistry analysis',
          'AI-powered insights'
        ],
        limitations: [
          'Limited to 7 days',
          'Converts to free after expiry'
        ]
      },
      {
        id: 'paid_monthly',
        name: 'Premium Monthly',
        price: 29.99,
        duration: '30 days',
        currency: 'USD',
        features: [
          'Unlimited analyses',
          'Full birth chart analysis',
          'All prediction types',
          'Detailed health insights',
          'Palmistry analysis',
          'AI-powered insights',
          'Priority support',
          'Export reports (PDF)',
          'Historical analysis tracking'
        ],
        limitations: []
      },
      {
        id: 'paid_yearly',
        name: 'Premium Yearly',
        price: 299.99,
        duration: '365 days',
        currency: 'USD',
        savings: '16% off',
        features: [
          'All Premium Monthly features',
          'Save $60 per year',
          'Extended historical data',
          'Premium support'
        ],
        limitations: []
      }
    ]
  });
});

// Start trial
router.post(
  '/start-trial',
  authenticate,
  logActivity('TRIAL_STARTED'),
  async (req: AuthRequest, res: Response) => {
    try {
      const user = req.user!;

      // Check if user already had a trial
      if (user.subscriptionTier === 'trial' || user.trialExpiresAt) {
        return res.status(400).json({ error: 'Trial already used' });
      }

      // Set trial expiration to 7 days from now
      const trialExpiresAt = new Date();
      trialExpiresAt.setDate(trialExpiresAt.getDate() + 7);

      user.subscriptionTier = 'trial';
      user.trialExpiresAt = trialExpiresAt;
      user.maxAnalysisPerDay = 10;
      await user.save();

      res.json({
        message: 'Trial started successfully',
        user: {
          subscriptionTier: user.subscriptionTier,
          trialExpiresAt: user.trialExpiresAt,
          maxAnalysisPerDay: user.maxAnalysisPerDay
        }
      });
    } catch (error) {
      console.error('Error starting trial:', error);
      res.status(500).json({ error: 'Server error starting trial' });
    }
  }
);

// Create payment intent (Stripe)
router.post(
  '/create-payment-intent',
  authenticate,
  logActivity('PAYMENT_INITIATED'),
  async (req: AuthRequest, res: Response) => {
    try {
      if (!stripe) {
        return res.status(503).json({ 
          error: 'Payment processing not configured. Please contact administrator.' 
        });
      }

      const { planId } = req.body;

      const prices: { [key: string]: number } = {
        paid_monthly: 2999, // $29.99 in cents
        paid_yearly: 29999  // $299.99 in cents
      };

      const amount = prices[planId];
      if (!amount) {
        return res.status(400).json({ error: 'Invalid plan selected' });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'usd',
        metadata: {
          userId: req.user!._id.toString(),
          planId
        }
      });

      res.json({
        clientSecret: paymentIntent.client_secret
      });
    } catch (error) {
      console.error('Error creating payment intent:', error);
      res.status(500).json({ error: 'Server error creating payment intent' });
    }
  }
);

// Confirm payment and upgrade subscription
router.post(
  '/confirm-payment',
  authenticate,
  logActivity('PAYMENT_CONFIRMED'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { planId, paymentIntentId } = req.body;

      // In production, verify payment with Stripe
      // For now, we'll simulate successful payment

      const user = req.user!;
      const subscriptionExpiresAt = new Date();

      if (planId === 'paid_monthly') {
        subscriptionExpiresAt.setDate(subscriptionExpiresAt.getDate() + 30);
      } else if (planId === 'paid_yearly') {
        subscriptionExpiresAt.setDate(subscriptionExpiresAt.getDate() + 365);
      } else {
        return res.status(400).json({ error: 'Invalid plan' });
      }

      user.subscriptionTier = 'paid';
      user.subscriptionExpiresAt = subscriptionExpiresAt;
      user.maxAnalysisPerDay = 999;
      await user.save();

      res.json({
        message: 'Payment successful! Subscription upgraded.',
        user: {
          subscriptionTier: user.subscriptionTier,
          subscriptionExpiresAt: user.subscriptionExpiresAt,
          maxAnalysisPerDay: user.maxAnalysisPerDay
        }
      });
    } catch (error) {
      console.error('Error confirming payment:', error);
      res.status(500).json({ error: 'Server error confirming payment' });
    }
  }
);

// Get current subscription status
router.get(
  '/subscription-status',
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const user = req.user!;
      
      res.json({
        subscriptionTier: user.subscriptionTier,
        trialExpiresAt: user.trialExpiresAt,
        subscriptionExpiresAt: user.subscriptionExpiresAt,
        maxAnalysisPerDay: user.maxAnalysisPerDay,
        analysisCount: user.analysisCount
      });
    } catch (error) {
      console.error('Error fetching subscription status:', error);
      res.status(500).json({ error: 'Server error fetching subscription status' });
    }
  }
);

export default router;
