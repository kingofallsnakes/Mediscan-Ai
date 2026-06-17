import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import imageRoutes from './routes/images.js';
import analysisRoutes from './routes/analysis.js';
import aiRoutes from './routes/ai.js';
import reportRoutes from './routes/reports.js';
import patientRoutes from './routes/patients.js';
import adminRoutes from './routes/admin.js';
import researchRoutes from './routes/research.js';

const app = express();

// ---- Security Middleware ----
app.use(helmet());
const allowedOrigins = [
  ...env.corsOrigin.split(',').map(origin => origin.trim()),
  'https://mediscan-smart-ai.vercel.app'
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(apiLimiter);

// ---- Health Check ----
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'MediScan AI Backend is running',
    timestamp: new Date().toISOString(),
    environment: env.nodeEnv,
  });
});

// ---- API Routes ----
app.use('/api/images', imageRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/research', researchRoutes);

// ---- 404 Handler ----
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
  });
});

// ---- Global Error Handler ----
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success: false,
      error: `File too large. Maximum size is ${env.maxFileSizeMb}MB`,
    });
  }

  res.status(err.status || 500).json({
    success: false,
    error: env.nodeEnv === 'production' ? 'Internal server error' : err.message,
  });
});

// ---- Start Server ----
app.listen(env.port, () => {
  console.log(`
╔══════════════════════════════════════════════╗
║          🏥 MediScan AI Backend              ║
║          Running on port ${env.port}               ║
║          Environment: ${env.nodeEnv}          ║
╚══════════════════════════════════════════════╝
  `);
});

export default app;
