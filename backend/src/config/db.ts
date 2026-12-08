import mongoose from 'mongoose';

const REQUIRED_ENV_VARS = ['MONGODB_URI', 'JWT_SECRET'] as const;

export function validateEnv(): void {
  const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.warn(
      `[Env] Missing recommended environment variables: ${missing.join(', ')}`
    );
  }
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    console.warn(
      '[Env] RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET not set — payment order endpoints will fail until configured.'
    );
  }
}

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not defined');
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`[MongoDB] Connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error('[MongoDB] Connection error:', error);
    throw error;
  }

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] Runtime error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] Disconnected');
  });
}

export async function disconnectDB(): Promise<void> {
  await mongoose.connection.close();
  console.log('[MongoDB] Connection closed gracefully');
}
