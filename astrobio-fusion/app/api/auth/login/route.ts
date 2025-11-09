import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import ActivityLog from '@/models/ActivityLog';
import { verifyPassword, generateToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    await dbConnect();

    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      );
    }

    const user = await User.findOne({ username });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const isValidPassword = await verifyPassword(password, user.password);

    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Check if trial has expired
    if (user.subscriptionTier === 'trial' && user.trialEndDate) {
      if (new Date() > user.trialEndDate) {
        user.subscriptionTier = 'free';
        user.creditsRemaining = 3;
        await user.save();
      }
    }

    await ActivityLog.create({
      userId: user._id,
      username: user.username,
      action: 'login',
      details: 'User logged in',
      ipAddress: req.headers.get('x-forwarded-for') || 'unknown',
    });

    const token = generateToken(user._id.toString(), user.username, user.role);

    return NextResponse.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        subscriptionTier: user.subscriptionTier,
        creditsRemaining: user.creditsRemaining,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Login failed', details: error.message },
      { status: 500 }
    );
  }
}
