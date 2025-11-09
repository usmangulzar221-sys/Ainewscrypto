import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  subscriptionTier: 'free' | 'trial' | 'paid';
  trialExpiresAt?: Date;
  subscriptionExpiresAt?: Date;
  createdAt: Date;
  lastLogin?: Date;
  analysisCount: number;
  maxAnalysisPerDay: number;
}

const UserSchema: Schema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  subscriptionTier: {
    type: String,
    enum: ['free', 'trial', 'paid'],
    default: 'free'
  },
  trialExpiresAt: {
    type: Date
  },
  subscriptionExpiresAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date
  },
  analysisCount: {
    type: Number,
    default: 0
  },
  maxAnalysisPerDay: {
    type: Number,
    default: 3
  }
});

export default mongoose.model<IUser>('User', UserSchema);
