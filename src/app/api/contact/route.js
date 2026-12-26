import { NextResponse } from 'next/server';
import validator from 'validator';
import ContactMessage from '@/models/ContactMessage';
import connectDB from '@/lib/db';

export async function POST(request) {
  try {
    const { name, email, subject, message } = await request.json();
    if (typeof email !== 'string' || !validator.isEmail(email)) {
      return NextResponse.json({ success: false, message: 'Invalid email address' }, { status: 400 });
    }

    await connectDB();
    await ContactMessage.create({ name, email, subject, message });
    return NextResponse.json({ success: true, message: "Message sent! We'll get back to you soon." });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return NextResponse.json({ success: false, message: 'Please check your name and message' }, { status: 400 });
    }
    console.error('Contact error:', error);
    return NextResponse.json({ success: false, message: 'Something went wrong' }, { status: 500 });
  }
}
