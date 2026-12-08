import { Router, Request, Response } from 'express';
import { Plan } from '../models/Plan.js';

const router = Router();

// GET /api/plans
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const plans = await Plan.find().sort({ durationDays: 1 }).lean();
    res.status(200).json({ plans });
  } catch (error) {
    console.error('[Plans] Fetch error:', error);
    res.status(500).json({ message: 'Failed to load membership plans' });
  }
});

export default router;
