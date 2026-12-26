import { NextResponse } from 'next/server';
import { authMiddleware } from '@/lib/auth';
import User from '@/models/User';

export async function PUT(request) {
  try {
    const auth = await authMiddleware(request);
    if (auth.error) {
      return NextResponse.json({ success: false, message: auth.error }, { status: auth.status });
    }

    const { name } = await request.json();
    const trimmed = typeof name === 'string' ? name.trim() : '';
    if (!trimmed || trimmed.length > 100) {
      return NextResponse.json({ success: false, message: 'Name must be 1 to 100 characters' }, { status: 400 });
    }

    await User.findByIdAndUpdate(auth.userId, { name: trimmed });
    return NextResponse.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json({ success: false, message: 'Something went wrong' }, { status: 500 });
  }
}
