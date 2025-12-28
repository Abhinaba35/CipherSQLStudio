import mongoose from 'mongoose';

let mongoConnection = null;

export const connectMongoDB = async () => {
  try {
    if (mongoConnection) {
      return mongoConnection;
    }

    const mongoURI = process.env.MONGODB_URI;
    
    if (!mongoURI) {
      throw new Error('MONGODB_URI environment variable is not set');
    }

    mongoConnection = await mongoose.connect(mongoURI, {
    });

    console.log('MongoDB connected successfully');
    return mongoConnection;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
};

export const disconnectMongoDB = async () => {
  if (mongoConnection) {
    await mongoose.disconnect();
    mongoConnection = null;
    console.log('MongoDB disconnected');
  }
};


