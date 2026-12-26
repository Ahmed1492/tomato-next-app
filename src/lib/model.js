import mongoose from 'mongoose';

// Mongoose keeps compiled models across hot reloads, so in development a schema
// change would be ignored (new fields silently dropped) until a server restart.
export const defineModel = (name, schema) => {
  if (process.env.NODE_ENV === 'development' && mongoose.models[name]) {
    mongoose.deleteModel(name);
  }
  return mongoose.models[name] || mongoose.model(name, schema);
};
