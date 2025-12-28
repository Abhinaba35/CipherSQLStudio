import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { connectMongoDB } from './config/mongodb.js';
import { connectPostgreSQL } from './config/postgresql.js';
import assignmentRoutes from './routes/assignments.js';
import queryRoutes from './routes/query.js';
import hintRoutes from './routes/hint.js';
import authRoutes from './routes/auth.js';
import sampleDataRoutes from './routes/sample-data.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Type'],
  optionsSuccessStatus: 200
}));

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    port: PORT,
    corsOrigin: process.env.FRONTEND_URL || 'http://localhost:5173'
  });
});

app.get('/', (req, res) => {
  res.json({ 
    message: 'CipherSQLStudio Backend API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      auth: '/api/auth',
      assignments: '/api/assignments',
      query: '/api/query',
      hint: '/api/hint',
      sampleData: '/api/sample-data'
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/query', queryRoutes);
app.use('/api/hint', hintRoutes);
app.use('/api/sample-data', sampleDataRoutes);

app.use(errorHandler);

const startServer = async () => {
  try {
    await connectMongoDB();
    await connectPostgreSQL();
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://0.0.0.0:${PORT}`);
      console.log(`Local: http://localhost:${PORT}`);
      console.log(`MongoDB: Connected`);
      console.log(`PostgreSQL: Connected`);
      console.log(`CORS enabled for: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;


