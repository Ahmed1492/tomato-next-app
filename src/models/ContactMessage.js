import mongoose from 'mongoose';
import { defineModel } from '@/lib/model';

const contactMessageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, maxlength: 254 },
  subject: { type: String, default: '', maxlength: 100 },
  message: { type: String, required: true, trim: true, maxlength: 5000 },
}, { timestamps: true });

const ContactMessage = defineModel('ContactMessage', contactMessageSchema);

export default ContactMessage;
