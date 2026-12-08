import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';

import { connectDB, disconnectDB, validateEnv } from './config/db.js';
import { seedPlans } from './utils/seedPlans.js';
import authRoutes from './routes/auth.js';
import plansRoutes from './routes/plans.js';
import paymentRoutes from './routes/payment.js';

dotenv.config();
validateEnv();

const app: Application = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_ORIGIN =
  process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:3000';

app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', service: 'Apex Fitness Club API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/plans', plansRoutes);
app.use('/api/payment', paymentRoutes);

async function startServer(): Promise<void> {
  await connectDB();
  await seedPlans();

  const server = app.listen(PORT, () => {
    console.log(`[Server] Apex Fitness Club backend running on port ${PORT}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`[Server] Received ${signal}, shutting down...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

if (process.env.NODE_ENV !== 'test') {
  startServer().catch((err) => {
    console.error('[Server] Startup failed:', err);
    process.exit(1);
  });
}

export default app;
