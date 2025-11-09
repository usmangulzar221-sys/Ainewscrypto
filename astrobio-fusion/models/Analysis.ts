import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAnalysis extends Document {
  userId: mongoose.Types.ObjectId;
  personalData: {
    name: string;
    dateOfBirth: Date;
    timeOfBirth: string;
    placeOfBirth: string;
    latitude?: number;
    longitude?: number;
    height?: number;
    weight?: number;
    medicalConditions?: string;
  };
  birthChart: {
    sun: string;
    moon: string;
    ascendant: string;
    planets: any;
    houses: any;
  };
  predictions: {
    astrological: string;
    health: string;
    kundli: string;
    doshaAnalysis: string;
    remedies: string[];
  };
  createdAt: Date;
}

const AnalysisSchema: Schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    personalData: {
      name: { type: String, required: true },
      dateOfBirth: { type: Date, required: true },
      timeOfBirth: { type: String, required: true },
      placeOfBirth: { type: String, required: true },
      latitude: Number,
      longitude: Number,
      height: Number,
      weight: Number,
      medicalConditions: String,
    },
    birthChart: {
      sun: String,
      moon: String,
      ascendant: String,
      planets: Schema.Types.Mixed,
      houses: Schema.Types.Mixed,
    },
    predictions: {
      astrological: String,
      health: String,
      kundli: String,
      doshaAnalysis: String,
      remedies: [String],
    },
  },
  {
    timestamps: true,
  }
);

const Analysis: Model<IAnalysis> = mongoose.models.Analysis || mongoose.model<IAnalysis>('Analysis', AnalysisSchema);

export default Analysis;
