import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Stripe from 'stripe';
import { authMiddleware } from '@/lib/auth';
import { DELIVERY_FEE, getDiscount } from '@/lib/pricing';
import { getStripeKey } from '@/lib/stripe';
import Food from '@/models/Food';
import Order from '@/models/Order';
import User from '@/models/User';
import connectDB from '@/lib/db';

const fail = (message, status) => NextResponse.json({ success: false, message }, { status });

export async function POST(request) {
  try {
    await connectDB();

    const auth = await authMiddleware(request);
    if (auth.error) return fail(auth.error, auth.status);

    const { items, address, promoCode, paymentMethod = 'cod' } = await request.json();

    if (!Array.isArray(items) || !items.length) return fail('Cart is empty', 400);
    if (!address) return fail('Delivery address is required', 400);
    if (!['cod', 'stripe'].includes(paymentMethod)) return fail('Invalid payment method', 400);

    const validItems = items.every((i) =>
      mongoose.isValidObjectId(i?._id) && Number.isInteger(i.quantity) && i.quantity > 0);
    if (!validItems) return fail('Invalid items in cart', 400);

    const stripeKey = getStripeKey();
    if (paymentMethod === 'stripe' && !stripeKey) {
      return fail('Online payment is not available right now. Please choose Cash on Delivery.', 503);
    }

    // Prices always come from the database, never from the browser
    const foods = await Food.find({ _id: { $in: items.map((i) => i._id) } }).lean();
    const foodById = new Map(foods.map((f) => [String(f._id), f]));
    if (items.some((i) => !foodById.has(String(i._id)))) {
      return fail('Some items are no longer available. Please review your cart.', 400);
    }
    const orderItems = items.map((i) => ({
      ...foodById.get(String(i._id)),
      _id: String(i._id),
      quantity: i.quantity,
    }));

    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const discount = getDiscount(promoCode, subtotal);
    const amount = Math.round((subtotal + DELIVERY_FEE - discount) * 100) / 100;

    const order = await Order.create({
      userId: auth.userId,
      items: orderItems,
      amount,
      address,
      paymentMethod,
      payment: false,
      status: 'Food Processing',
    });

    const baseUrl = request.headers.get('origin') || 'http://localhost:3000';
    const successUrl = `${baseUrl}/verify?success=true&orderId=${order._id}`;

    if (paymentMethod === 'cod') {
      await User.findByIdAndUpdate(auth.userId, { cartData: {} });
      return NextResponse.json({ success: true, orderId: order._id, session_url: successUrl });
    }

    // Stripe: the cart is cleared in /api/order/verify, once payment is confirmed
    try {
      const stripe = new Stripe(stripeKey);
      const line_items = orderItems.map((item) => ({
        price_data: {
          currency: 'usd',
          product_data: { name: item.name },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity,
      }));
      line_items.push({
        price_data: {
          currency: 'usd',
          product_data: { name: 'Delivery Charges' },
          unit_amount: DELIVERY_FEE * 100,
        },
        quantity: 1,
      });

      const discounts = [];
      if (discount > 0) {
        const coupon = await stripe.coupons.create({
          amount_off: Math.round(discount * 100),
          currency: 'usd',
          duration: 'once',
          max_redemptions: 1,
        });
        discounts.push({ coupon: coupon.id });
      }

      const session = await stripe.checkout.sessions.create({
        line_items,
        mode: 'payment',
        ...(discounts.length ? { discounts } : {}),
        success_url: successUrl,
        cancel_url: `${baseUrl}/verify?success=false&orderId=${order._id}`,
      });
      order.stripeSessionId = session.id;
      await order.save();

      return NextResponse.json({ success: true, session_url: session.url, orderId: order._id });
    } catch (stripeErr) {
      console.error('Stripe error:', stripeErr.message);
      await Order.findByIdAndDelete(order._id);
      return fail('Could not start online payment. You have not been charged.', 502);
    }
  } catch (error) {
    console.error('Place order error:', error.message);
    return fail('Something went wrong', 500);
  }
}
