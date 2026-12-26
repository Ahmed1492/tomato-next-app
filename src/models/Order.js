import mongoose from 'mongoose';
import { defineModel } from '@/lib/model';

const orderSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  items: {
    type: Array,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  address: {
    type: Object,
    required: true
  },
  status: {
    type: String,
    default: 'Food Processing'
  },
  paymentMethod: {
    type: String,
    enum: ['cod', 'stripe']
  },
  stripeSessionId: {
    type: String
  },
  payment: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

const Order = defineModel('Order', orderSchema);

export default Order;