import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { authMiddleware } from '@/lib/auth';
import User from '@/models/User';
import connectDB from '@/lib/db';

export async function PUT(request) {
  try {
    await connectDB();

    const auth = await authMiddleware(request);
    if (auth.error) {
      return NextResponse.json({
        success: false,
        message: auth.error
      }, { status: auth.status });
    }

    const { itemId } = await request.json();
    if (!mongoose.isValidObjectId(itemId)) {
      return NextResponse.json({ success: false, message: 'Invalid item' }, { status: 400 });
    }

    const key = `cartData.${itemId}`;
    const user =
      (await User.findOneAndUpdate({ _id: auth.userId, [key]: { $gt: 1 } }, { $inc: { [key]: -1 } }, { new: true })) ||
      (await User.findByIdAndUpdate(auth.userId, { $unset: { [key]: 1 } }, { new: true }));
    const cartData = user.cartData || {};

    return NextResponse.json({
      success: true,
      cartData,
      message: 'Removed from cart'
    });

  } catch (error) {
    console.error('Remove from cart error:', error);
    return NextResponse.json({
      success: false,
      message: 'Something went wrong',
      error: error.message
    }, { status: 500 });
  }
}