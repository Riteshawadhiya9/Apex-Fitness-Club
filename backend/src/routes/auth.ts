import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { User, type IUserDocument } from '../models/User.js';
import { PhoneOtp } from '../models/PhoneOtp.js';
import { AUTH_COOKIE_NAME, requireAuth } from '../middleware/auth.js';
import { isValidPhone, normalizePhone, sendOtpSms } from '../utils/sms.js';

const router = Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? 'strict' : 'lax') as 'strict' | 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  };
}

function setAuthCookie(res: Response, userId: string): void {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn'];
  const token = jwt.sign({ userId }, secret, { expiresIn });
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
}

async function syncExpiredMembership(user: IUserDocument): Promise<void> {
  if (
    user.activeMembership?.status === 'active' &&
    user.activeMembership.endDate &&
    new Date(user.activeMembership.endDate).getTime() <= Date.now()
  ) {
    user.activeMembership.status = 'expired';
    await user.save();
  }
}

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, password } = req.body as {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
    };

    if (!name?.trim() || !email?.trim() || !phone?.trim() || !password) {
      res.status(400).json({ message: 'Name, email, phone, and password are required' });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({ message: 'Password must be at least 8 characters' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      res.status(409).json({ message: 'An account with this email already exists' });
      return;
    }

    const normalizedPhone = normalizePhone(phone);
    const verifiedOtp = normalizedPhone
      ? await PhoneOtp.findOne({ phone: normalizedPhone, verified: true }).sort({ createdAt: -1 })
      : null;

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: normalizedPhone || phone.trim(),
      phoneVerified: Boolean(verifiedOtp),
      password,
    });

    setAuthCookie(res, String(user._id));
    res.status(201).json({ user: user.toSafeJSON() });
  } catch (error) {
    console.error('[Auth] Register error:', error);
    res.status(500).json({ message: 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body as {
      email?: string;
      password?: string;
    };

    if (!email?.trim() || !password) {
      res.status(400).json({ message: 'Email and password are required' });
      return;
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    await syncExpiredMembership(user);
    setAuthCookie(res, String(user._id));
    res.status(200).json({ user: user.toSafeJSON() });
  } catch (error) {
    console.error('[Auth] Login error:', error);
    res.status(500).json({ message: 'Authentication failed' });
  }
});

// POST /api/auth/google
router.post('/google', async (req: Request, res: Response): Promise<void> => {
  try {
    const { credential } = req.body as { credential?: string };
    const clientId = process.env.GOOGLE_CLIENT_ID;

    if (!clientId) {
      res.status(500).json({ message: 'Google OAuth is not configured on the server' });
      return;
    }

    if (!credential) {
      res.status(400).json({ message: 'Google credential token is required' });
      return;
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });

    const payload = ticket.getPayload();
    if (!payload?.email || !payload.sub) {
      res.status(401).json({ message: 'Invalid Google token payload' });
      return;
    }

    if (payload.email_verified === false) {
      res.status(401).json({ message: 'Google email is not verified' });
      return;
    }

    const normalizedEmail = payload.email.trim().toLowerCase();
    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      user = await User.create({
        name: payload.name?.trim() || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        phone: '',
        googleId: payload.sub,
        authProvider: 'google',
      });
    } else if (!user.googleId) {
      user.googleId = payload.sub;
      await user.save();
    }

    await syncExpiredMembership(user);
    setAuthCookie(res, String(user._id));
    res.status(200).json({ user: user.toSafeJSON() });
  } catch (error) {
    console.error('[Auth] Google auth error:', error);
    res.status(401).json({ message: 'Google authentication failed' });
  }
});

// POST /api/auth/otp/send
router.post('/otp/send', async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone } = req.body as { phone?: string };
    const normalizedPhone = normalizePhone(phone || '');

    if (!isValidPhone(normalizedPhone)) {
      res.status(400).json({ message: 'Please enter a valid 10-digit or E.164 phone number' });
      return;
    }

    // 30-second resend cooldown
    const recent = await PhoneOtp.findOne({ phone: normalizedPhone }).sort({ createdAt: -1 });
    if (recent && Date.now() - recent.createdAt.getTime() < 30_000) {
      const waitSec = Math.ceil((30_000 - (Date.now() - recent.createdAt.getTime())) / 1000);
      res.status(429).json({
        message: `Please wait ${waitSec}s before requesting another OTP`,
      });
      return;
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const otpHash = await bcrypt.hash(otp, 10);

    await PhoneOtp.deleteMany({ phone: normalizedPhone });
    await PhoneOtp.create({
      phone: normalizedPhone,
      otpHash,
      attempts: 0,
      verified: false,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
    });

    const smsResult = await sendOtpSms(normalizedPhone, otp);

    res.status(200).json({
      message: smsResult.delivered
        ? `Verification code sent to ${normalizedPhone}`
        : `Dev mode: verification code generated for ${normalizedPhone}`,
      phone: normalizedPhone,
      expiresInSeconds: 300,
      ...(smsResult.devOtp ? { devOtp: smsResult.devOtp } : {}),
    });
  } catch (error) {
    console.error('[Auth] OTP send error:', error);
    res.status(500).json({ message: 'Failed to send verification code' });
  }
});

// POST /api/auth/otp/verify
router.post('/otp/verify', async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone, otp, purpose = 'login', name } = req.body as {
      phone?: string;
      otp?: string;
      purpose?: 'login' | 'verify';
      name?: string;
    };

    const normalizedPhone = normalizePhone(phone || '');
    if (!isValidPhone(normalizedPhone) || !otp?.trim()) {
      res.status(400).json({ message: 'Phone number and 6-digit OTP are required' });
      return;
    }

    const record = await PhoneOtp.findOne({ phone: normalizedPhone }).sort({ createdAt: -1 });
    if (!record || record.expiresAt.getTime() <= Date.now()) {
      res.status(400).json({ message: 'OTP has expired or was not requested. Please resend.' });
      return;
    }

    if (record.attempts >= 5) {
      res.status(429).json({ message: 'Too many incorrect attempts. Please request a new OTP.' });
      return;
    }

    const isMatch = await bcrypt.compare(otp.trim(), record.otpHash);
    if (!isMatch) {
      record.attempts += 1;
      await record.save();
      res.status(401).json({ message: 'Invalid verification code' });
      return;
    }

    record.verified = true;
    await record.save();

    if (purpose === 'verify') {
      // If the user is already signed in via JWT cookie, attach & verify their phone
      const token = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
      if (token && process.env.JWT_SECRET) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET) as { userId?: string };
          if (decoded.userId) {
            const currentUser = await User.findById(decoded.userId);
            if (currentUser) {
              currentUser.phone = normalizedPhone;
              currentUser.phoneVerified = true;
              await currentUser.save();
              res.status(200).json({
                verified: true,
                phone: normalizedPhone,
                user: currentUser.toSafeJSON(),
              });
              return;
            }
          }
        } catch {
          // ignore invalid/expired token and just return verified: true
        }
      }

      res.status(200).json({ verified: true, phone: normalizedPhone });
      return;
    }

    // purpose === 'login': sign in or create member by phone
    let user = await User.findOne({ phone: normalizedPhone });
    if (!user) {
      const digits = normalizedPhone.replace(/^\+/, '');
      user = await User.create({
        name: name?.trim() || 'Apex Member',
        email: `${digits}@phone.apexclub.local`,
        phone: normalizedPhone,
        phoneVerified: true,
        authProvider: 'phone',
      });
    } else if (!user.phoneVerified) {
      user.phoneVerified = true;
      await user.save();
    }

    await syncExpiredMembership(user);
    setAuthCookie(res, String(user._id));
    res.status(200).json({ verified: true, user: user.toSafeJSON() });
  } catch (error) {
    console.error('[Auth] OTP verify error:', error);
    res.status(500).json({ message: 'Failed to verify OTP' });
  }
});

// POST /api/auth/logout
router.post('/logout', (_req: Request, res: Response): void => {
  const { maxAge: _maxAge, ...clearOpts } = getCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, clearOpts);
  res.status(200).json({ message: 'Logged out successfully' });
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    await syncExpiredMembership(req.user);
    res.status(200).json({ user: req.user.toSafeJSON() });
  } catch (error) {
    console.error('[Auth] Me error:', error);
    res.status(500).json({ message: 'Failed to fetch member profile' });
  }
});

// PATCH /api/auth/profile
router.patch('/profile', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    const { name, phone } = req.body as { name?: string; phone?: string };

    if (name !== undefined) {
      if (!name.trim()) {
        res.status(400).json({ message: 'Full name cannot be empty' });
        return;
      }
      req.user.name = name.trim();
    }

    if (phone !== undefined) {
      if (!phone.trim()) {
        res.status(400).json({ message: 'Phone number cannot be empty' });
        return;
      }
      const normalizedPhone = normalizePhone(phone) || phone.trim();
      if (normalizedPhone !== req.user.phone) {
        const verifiedOtp = await PhoneOtp.findOne({
          phone: normalizedPhone,
          verified: true,
        }).sort({ createdAt: -1 });
        req.user.phone = normalizedPhone;
        req.user.phoneVerified = Boolean(verifiedOtp);
      }
    }

    await req.user.save();
    res.status(200).json({ user: req.user.toSafeJSON() });
  } catch (error) {
    console.error('[Auth] Profile update error:', error);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

export default router;
