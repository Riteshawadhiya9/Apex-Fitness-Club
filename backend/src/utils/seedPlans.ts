import { Plan } from '../models/Plan.js';

const CANONICAL_PLANS = [
  {
    name: 'Monthly Access',
    slug: 'monthly',
    checkoutSlug: 'monthly-access',
    durationDays: 30,
    priceINR: 4999,
    tagline: 'Full access to the Iron Sanctuary and recovery suite with flexible monthly renewal.',
    features: [
      'Unlimited floor access (05:00 — 23:00)',
      'Luxury locker & eucalyptus towel service',
      '1 complimentary guest pass / month',
      'Digital QR club check-in pass',
    ],
    isPopular: false,
  },
  {
    name: 'Quarterly Transformation',
    slug: 'quarterly',
    checkoutSlug: 'quarterly-transform',
    durationDays: 90,
    priceINR: 12999,
    tagline: 'Structured 90-day strength & conditioning cycle with private performance coaching.',
    features: [
      'All Monthly Access privileges',
      '2 private coaching sessions',
      'Quarterly VO2 & force-plate diagnostics',
      '3 complimentary guest passes',
    ],
    isPopular: false,
  },
  {
    name: 'Apex Black VIP',
    slug: 'annual',
    checkoutSlug: 'apex-black-annual',
    durationDays: 365,
    priceINR: 39999,
    tagline: 'Our flagship annual membership with priority cryo booking and unlimited coaching.',
    features: [
      'All Quarterly Transformation benefits',
      'Unlimited private coaching access',
      'Priority cryo & thermal suite booking',
      'Dedicated private locker assignment',
      'Annual clinical diagnostics assessment',
      'Unlimited guest passes',
    ],
    isPopular: true,
  },
] as const;

export async function seedPlans(): Promise<void> {
  const count = await Plan.countDocuments();
  if (count > 0) {
    return;
  }

  await Plan.insertMany(CANONICAL_PLANS);
  console.log('[Seeder] Inserted 3 canonical Apex Fitness Club membership plans');
}
