import { NextResponse } from 'next/server';
import { adminMiddleware } from '@/lib/auth';
import { seedDatabase } from '@/lib/seed';

export async function POST(request) {
  try {
    const auth = await adminMiddleware(request);
    if (auth.error) {
      return NextResponse.json({ success: false, message: auth.error }, { status: auth.status });
    }

    const result = await seedDatabase();

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: result.message
      });
    } else {
      return NextResponse.json({
        success: false,
        message: result.error
      }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: error.message
    }, { status: 500 });
  }
}