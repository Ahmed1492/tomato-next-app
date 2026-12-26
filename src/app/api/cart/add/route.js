import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { authMiddleware } from '@/lib/auth';
import User from '@/models/User';
import connectDB from '@/lib/db';

export async function POST(request) {
  try {
    await connectDB();

    const auth = await authMiddleware(request);
    if (auth.error) {
      return NextResponse.json({
        success: false,
        message: auth.error
      }, { status: auth.status });
    }

    const { itemId, quantity = 1 } = await request.json();
    if (!mongoose.isValidObjectId(itemId) || !Number.isInteger(quantity) || quantity < 1) {
      return NextResponse.json({ success: false, message: 'Invalid item or quantity' }, { status: 400 });
    }

    // $inc is atomic, so quick repeated clicks can't overwrite each other
    const user = await User.findByIdAndUpdate(
      auth.userId,
      { $inc: { [`cartData.${itemId}`]: quantity } },
      { new: true }
    );
    const cartData = user.cartData;

    return NextResponse.json({
      success: true,
      cartData,
      message: 'Added to cart'
    });

  } catch (error) {
    console.error('Add to cart error:', error);
    return NextResponse.json({
      success: false,
      message: 'Something went wrong',
      error: error.message
    }, { status: 500 });
  }
}