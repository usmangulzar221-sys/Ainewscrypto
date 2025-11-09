import mongoose, { Document, Schema } from 'mongoose';

export interface IAnalysis extends Document {
  userId: mongoose.Types.ObjectId;
  personalData: {
    name: string;
    dateOfBirth: Date;
    timeOfBirth: string;
    placeOfBirth: string;
    latitude: number;
    longitude: number;
    height?: number;
    weight?: number;
    medicalConditions?: string[];
  };
  birthChart: {
    sun: any;
    moon: any;
    ascendant: any;
    planets: any[];
    houses: any[];
    aspects: any[];
  };
  vedicAnalysis: any;
  westernAnalysis: any;
  healthAnalysis: {
    doshas: {
      vata: number;
      pitta: number;
      kapha: number;
    };
    healthRisks: string[];
    recommendations: string[];
  };
  predictions: {
    daily: string;
    monthly: string;
    yearly: string;
    career: string;
    health: string;
    relationships: string;
  };
  aiInsights: string;
  createdAt: Date;
}

const AnalysisSchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  personalData: {
    name: { type: String, required: true },
    dateOfBirth: { type: Date, required: true },
    timeOfBirth: { type: String, required: true },
    placeOfBirth: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    height: Number,
    weight: Number,
    medicalConditions: [String]
  },
  birthChart: {
    sun: Schema.Types.Mixed,
    moon: Schema.Types.Mixed,
    ascendant: Schema.Types.Mixed,
    planets: [Schema.Types.Mixed],
    houses: [Schema.Types.Mixed],
    aspects: [Schema.Types.Mixed]
  },
  vedicAnalysis: Schema.Types.Mixed,
  westernAnalysis: Schema.Types.Mixed,
  healthAnalysis: {
    doshas: {
      vata: Number,
      pitta: Number,
      kapha: Number
    },
    healthRisks: [String],
    recommendations: [String]
  },
  predictions: {
    daily: String,
    monthly: String,
    yearly: String,
    career: String,
    health: String,
    relationships: String
  },
  aiInsights: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model<IAnalysis>('Analysis', AnalysisSchema);
