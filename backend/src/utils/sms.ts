// ─────────────────────────────────────────────────────────────────────────────
// Pluggable SMS OTP Sender
// Supports Twilio, MSG91, or Dev/Test Mode fallback (console + devOtp).
// ─────────────────────────────────────────────────────────────────────────────

export interface SmsSendResult {
  provider: 'twilio' | 'msg91' | 'dev';
  delivered: boolean;
  devOtp?: string;
}

/**
 * Normalize a phone number to E.164-like format (defaults 10-digit numbers to +91).
 */
export function normalizePhone(raw: string): string {
  const cleaned = raw.replace(/[\s\-().]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  // Strip leading 0 on 11-digit local Indian numbers (e.g. 09876543210)
  const digits = cleaned.replace(/^0+/, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return `+${digits}`;
  return cleaned;
}

export function isValidPhone(normalized: string): boolean {
  return /^\+[1-9]\d{7,14}$/.test(normalized);
}

export async function sendOtpSms(phone: string, otp: string): Promise<SmsSendResult> {
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_PHONE_NUMBER;

  if (twilioSid && twilioToken && twilioFrom) {
    const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
    const body = new URLSearchParams({
      To: phone,
      From: twilioFrom,
      Body: `Your Apex Fitness Club verification code is ${otp}. Valid for 5 minutes.`,
    });

    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Twilio SMS failed: ${res.status} ${errText}`);
    }

    return { provider: 'twilio', delivered: true };
  }

  const msg91Key = process.env.MSG91_AUTH_KEY;
  const msg91Template = process.env.MSG91_TEMPLATE_ID;
  if (msg91Key && msg91Template) {
    const res = await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      headers: {
        authkey: msg91Key,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: msg91Template,
        mobile: phone.replace(/^\+/, ''),
        otp,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`MSG91 SMS failed: ${res.status} ${errText}`);
    }

    return { provider: 'msg91', delivered: true };
  }

  // Dev / Test Mode fallback
  console.log(`\n[SMS Dev Mode] OTP for ${phone} -> ${otp} (expires in 5m)\n`);
  return {
    provider: 'dev',
    delivered: false,
    devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
  };
}
