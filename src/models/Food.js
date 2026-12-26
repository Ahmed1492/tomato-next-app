import mongoose from 'mongoose';
import { defineModel } from '@/lib/model';

const foodSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  image: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  public_id: {
    type: String,
    required: false
  }
}, { timestamps: true });

const Food = defineModel('Food', foodSchema);

export default Food;