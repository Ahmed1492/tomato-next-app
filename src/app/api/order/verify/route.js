import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Stripe from 'stripe';
import { authMiddleware } from '@/lib/auth';
import { getStripeKey } from '@/lib/stripe';
import Order from '@/models/Order';
import User from '@/models/User';
import connectDB from '@/lib/db';

const reply = (success, message, status = 200) =>
  NextResponse.json({ success, message }, { status });

export async function POST(request) {
  try {
    await connectDB();

    const auth = await authMiddleware(request);
    if (auth.error) return reply(false, auth.error, auth.status);

    const { orderId, success } = await request.json();
    if (!mongoose.isValidObjectId(orderId)) return reply(false, 'Order not found', 404);

    const order = await Order.findOne({ _id: orderId, userId: auth.userId });
    if (!order) return reply(false, 'Order not found', 404);

    if (order.paymentMethod === 'cod' || order.payment) return reply(true, 'Order confirmed');

    // Ask Stripe whether the order was paid; the URL alone proves nothing
    const stripeKey = getStripeKey();
    if (!stripeKey || !order.stripeSessionId) return reply(false, 'Payment not confirmed');

    const stripe = new Stripe(stripeKey);
    const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);

    if (session.payment_status === 'paid') {
      order.payment = true;
      await order.save();
      await User.findByIdAndUpdate(auth.userId, { cartData: {} });
      return reply(true, 'Payment successful');
    }

    if (success === 'false' && order.status !== 'Cancelled') {
      // Close the payment page first, so a cancelled order can't be paid later
      if (session.status === 'open') await stripe.checkout.sessions.expire(session.id);
      order.status = 'Cancelled';
      await order.save();
    }
    return reply(false, 'Payment not completed');
  } catch (error) {
    console.error('Verify order error:', error);
    return reply(false, 'Something went wrong', 500);
  }
}
