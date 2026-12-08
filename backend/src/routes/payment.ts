import crypto from 'crypto';
import { Router, Request, Response } from 'express';
import Razorpay from 'razorpay';
import { Plan } from '../models/Plan.js';
import { Payment } from '../models/Payment.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function getRazorpayClient(): { client: Razorpay; keyId: string; keySecret: string } {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials are not configured on the server');
  }
  return {
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
    keySecret,
  };
}

// POST /api/payment/create-order
router.post('/create-order', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    const { planSlug, planId, gstin } = req.body as {
      planSlug?: string;
      planId?: string;
      gstin?: string;
      preferredStartDate?: string;
    };

    const plan = planId
      ? await Plan.findById(planId)
      : await Plan.findOne({
          $or: [{ slug: planSlug }, { checkoutSlug: planSlug }],
        });

    if (!plan) {
      res.status(404).json({ message: 'Selected membership plan not found' });
      return;
    }

    const { client, keyId } = getRazorpayClient();

    const amountINR = plan.priceINR;
    const baseINR = Math.round(amountINR / 1.18);
    const gstAmountINR = amountINR - baseINR;
    const amountPaise = amountINR * 100;

    const order = await client.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `apex_${String(req.user._id).slice(-6)}_${Date.now()}`,
      notes: {
        userId: String(req.user._id),
        planSlug: plan.checkoutSlug,
      },
    });

    await Payment.create({
      userId: req.user._id,
      planId: plan._id,
      planName: plan.name,
      razorpayOrderId: order.id,
      amountINR,
      gstAmountINR,
      gstin: gstin?.trim() || undefined,
      status: 'created',
    });

    res.status(201).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (error) {
    console.error('[Payment] Create order error:', error);
    const rzpError = error as {
      statusCode?: number;
      error?: { description?: string; code?: string };
    };
    const message =
      rzpError?.error?.description ||
      (error instanceof Error ? error.message : null) ||
      'Failed to create payment order';
    const status =
      typeof rzpError?.statusCode === 'number' && rzpError.statusCode >= 400
        ? rzpError.statusCode
        : 500;
    res.status(status).json({ message });
  }
});

// POST /api/payment/verify
router.post('/verify', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      preferredStartDate,
    } = req.body as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      preferredStartDate?: string;
    };

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      res.status(400).json({ message: 'Missing Razorpay verification fields' });
      return;
    }

    const { keySecret } = getRazorpayClient();

    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
      userId: req.user._id,
    });

    if (!payment) {
      res.status(404).json({ message: 'Payment order not found' });
      return;
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(razorpay_signature, 'utf8');
    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const isValid =
      sigBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(sigBuf, expectedBuf);

    if (!isValid) {
      payment.status = 'failed';
      payment.razorpayPaymentId = razorpay_payment_id;
      await payment.save();
      res.status(400).json({ message: 'Invalid payment signature' });
      return;
    }

    const plan = await Plan.findById(payment.planId);
    if (!plan) {
      res.status(404).json({ message: 'Associated plan not found' });
      return;
    }

    // Mark payment as paid
    payment.status = 'paid';
    payment.razorpayPaymentId = razorpay_payment_id;
    payment.razorpaySignature = razorpay_signature;
    await payment.save();

    // Activate or extend membership
    const now = new Date();
    const existing = req.user.activeMembership;
    const isCurrentlyActive =
      existing?.status === 'active' &&
      existing.endDate &&
      new Date(existing.endDate).getTime() > now.getTime();

    const durationMs = plan.durationDays * 86_400_000;
    let startDate: Date;
    let endDate: Date;

    if (isCurrentlyActive && existing.startDate && existing.endDate) {
      startDate = new Date(existing.startDate);
      endDate = new Date(new Date(existing.endDate).getTime() + durationMs);
    } else {
      const parsedPref = preferredStartDate ? new Date(preferredStartDate) : null;
      const todayMidnight = new Date(now.toISOString().split('T')[0]);
      startDate =
        parsedPref && !Number.isNaN(parsedPref.getTime()) && parsedPref >= todayMidnight
          ? parsedPref
          : now;
      endDate = new Date(startDate.getTime() + durationMs);
    }

    const qrSecret = process.env.JWT_SECRET || 'apex-qr-secret';
    const qrToken =
      existing?.qrToken ||
      `AF-BLK-${crypto
        .createHmac('sha256', qrSecret)
        .update(String(req.user._id))
        .digest('hex')
        .slice(0, 12)
        .toUpperCase()}`;

    req.user.activeMembership = {
      planId: plan._id as typeof existing.planId,
      planSlug: plan.checkoutSlug,
      planName: plan.name,
      startDate,
      endDate,
      status: 'active',
      qrToken,
    };

    await req.user.save();

    res.status(200).json({
      success: true,
      user: req.user.toSafeJSON(),
      payment,
    });
  } catch (error) {
    console.error('[Payment] Verify error:', error);
    res.status(500).json({ message: 'Payment verification failed' });
  }
});

// GET /api/payment/history
router.get('/history', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    const records = await Payment.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const payments = records.map((p) => ({
      _id: String(p._id),
      date: new Date(p.createdAt).toISOString(),
      planName: p.planName,
      amount: p.amountINR,
      gstAmount: p.gstAmountINR,
      gstin: p.gstin ?? null,
      orderId: p.razorpayOrderId,
      paymentId: p.razorpayPaymentId || p.razorpayOrderId,
      status:
        p.status === 'paid'
          ? ('success' as const)
          : p.status === 'created'
          ? ('pending' as const)
          : ('failed' as const),
    }));

    res.status(200).json({ payments });
  } catch (error) {
    console.error('[Payment] History error:', error);
    res.status(500).json({ message: 'Failed to fetch payment history' });
  }
});

export default router;
