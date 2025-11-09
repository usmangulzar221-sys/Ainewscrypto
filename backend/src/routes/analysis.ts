import express, { Response } from 'express';
import { body, validationResult } from 'express-validator';
import { authenticate, checkSubscription, AuthRequest } from '../middleware/auth';
import { logActivity } from '../middleware/activity';
import Analysis from '../models/Analysis';
import User from '../models/User';
import { AstrologyService } from '../services/astrologyService';
import { HealthService } from '../services/healthService';
import { AIService } from '../services/aiService';

const router = express.Router();

// Create new analysis
router.post(
  '/create',
  authenticate,
  checkSubscription,
  logActivity('ANALYSIS_CREATED'),
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('dateOfBirth').isISO8601().withMessage('Valid date of birth is required'),
    body('timeOfBirth').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time format required (HH:MM)'),
    body('placeOfBirth').trim().notEmpty().withMessage('Place of birth is required'),
    body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
    body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required')
  ],
  async (req: AuthRequest, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        name,
        dateOfBirth,
        timeOfBirth,
        placeOfBirth,
        latitude,
        longitude,
        height,
        weight,
        medicalConditions
      } = req.body;

      const birthData = {
        dateOfBirth: new Date(dateOfBirth),
        timeOfBirth,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude)
      };

      // Calculate astrological data
      console.log('Calculating planetary positions...');
      const planets = AstrologyService.calculatePlanetPositions(birthData);
      const houses = AstrologyService.calculateHouses(birthData);
      const ascendant = AstrologyService.calculateAscendant(birthData);
      const aspects = AstrologyService.calculateAspects(planets);

      const sun = planets.find(p => p.name === 'Sun');
      const moon = planets.find(p => p.name === 'Moon');

      const birthChart = {
        sun,
        moon,
        ascendant,
        planets,
        houses,
        aspects
      };

      // Generate Vedic and Western analysis
      console.log('Generating astrological analysis...');
      const vedicAnalysis = AstrologyService.generateVedicAnalysis(planets, houses);
      const westernAnalysis = AstrologyService.generateWesternAnalysis(planets, houses);

      // Calculate health analysis
      console.log('Calculating health analysis...');
      const doshas = HealthService.calculateDoshas(birthData, planets);
      const healthRisks = HealthService.analyzeHealthRisks(doshas, planets, {
        height,
        weight,
        medicalConditions,
        dateOfBirth: new Date(dateOfBirth)
      });
      const recommendations = HealthService.generateRecommendations(doshas, healthRisks);

      const healthAnalysis = {
        doshas,
        healthRisks,
        recommendations,
        bmi: HealthService.calculateBMI(height, weight),
        dietPlan: HealthService.generateDietPlan(doshas)
      };

      // Generate AI predictions
      console.log('Generating AI predictions...');
      const predictions = await AIService.generatePredictions({
        birthChart,
        vedicAnalysis,
        westernAnalysis,
        healthAnalysis,
        personalData: { name, dateOfBirth, placeOfBirth }
      });

      // Create analysis record
      const analysis = new Analysis({
        userId: req.user!._id,
        personalData: {
          name,
          dateOfBirth: new Date(dateOfBirth),
          timeOfBirth,
          placeOfBirth,
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
          height,
          weight,
          medicalConditions
        },
        birthChart,
        vedicAnalysis,
        westernAnalysis,
        healthAnalysis,
        predictions: {
          daily: predictions.daily,
          monthly: predictions.monthly,
          yearly: predictions.yearly,
          career: predictions.career,
          health: predictions.health,
          relationships: predictions.relationships
        },
        aiInsights: predictions.aiInsights
      });

      await analysis.save();

      // Update user's analysis count
      await User.findByIdAndUpdate(req.user!._id, {
        $inc: { analysisCount: 1 }
      });

      res.status(201).json({
        message: 'Analysis created successfully',
        analysis: {
          id: analysis._id,
          birthChart,
          vedicAnalysis,
          westernAnalysis,
          healthAnalysis,
          predictions: analysis.predictions,
          aiInsights: analysis.aiInsights,
          disclaimer: HealthService.getHealthDisclaimer(),
          createdAt: analysis.createdAt
        }
      });
    } catch (error) {
      console.error('Analysis creation error:', error);
      res.status(500).json({ error: 'Server error during analysis creation' });
    }
  }
);

// Get user's analyses
router.get(
  '/my-analyses',
  authenticate,
  logActivity('ANALYSES_VIEWED'),
  async (req: AuthRequest, res: Response) => {
    try {
      const analyses = await Analysis.find({ userId: req.user!._id })
        .sort({ createdAt: -1 })
        .limit(20)
        .select('-__v');

      res.json({ analyses });
    } catch (error) {
      console.error('Error fetching analyses:', error);
      res.status(500).json({ error: 'Server error fetching analyses' });
    }
  }
);

// Get specific analysis
router.get(
  '/:id',
  authenticate,
  logActivity('ANALYSIS_VIEWED'),
  async (req: AuthRequest, res: Response) => {
    try {
      const analysis = await Analysis.findOne({
        _id: req.params.id,
        userId: req.user!._id
      });

      if (!analysis) {
        return res.status(404).json({ error: 'Analysis not found' });
      }

      res.json({
        analysis,
        disclaimer: HealthService.getHealthDisclaimer()
      });
    } catch (error) {
      console.error('Error fetching analysis:', error);
      res.status(500).json({ error: 'Server error fetching analysis' });
    }
  }
);

export default router;
