import mongoose from 'mongoose';
import { defineModel } from '@/lib/model';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  cartData: {
    type: Object,
    default: {}
  },
  image: {
    type: String,
    required: false
  },
  public_id: {
    type: String,
    required: false
  },
  favorites: {
    type: [String],
    default: []
  }
}, { minimize: false, timestamps: true });

const User = defineModel('User', userSchema);

export default User;