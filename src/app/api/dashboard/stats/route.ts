import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

const ITEM_VALUES: Record<string, number> = {
  'Milk': 3.5, 'Cheese': 5.0, 'Yogurt': 2.5, 'Butter': 4.0,
  'Spinach': 3.0, 'Lettuce': 2.0, 'Tomatoes': 2.5, 'Carrots': 1.5,
  'Bread': 2.5, 'Pasta': 1.5, 'Rice': 2.0, 'Oats': 3.0,
  'Chicken': 8.0, 'Beef': 12.0, 'Fish': 10.0, 'Eggs': 3.0,
};

function calculateExpiryDays(expiryDate: string): number {
  const today = new Date();
  const expiry = new Date(expiryDate);
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const items = await db.findItemsByUserId(user.id);

    const totalItems = items.length;
    const expiringSoon = items.filter(
      (item) => calculateExpiryDays(item.expiryDate) <= 3
    ).length;

    const estimatedValue = items.reduce((sum, item) => {
      const baseValue = ITEM_VALUES[item.name] || 3.0;
      const days = calculateExpiryDays(item.expiryDate);
      const adjustedValue = days <= 0 ? 0 : days <= 1 ? baseValue * 0.5 : baseValue;
      return sum + adjustedValue;
    }, 0);

    const wastePrevented = (expiringSoon * 0.5).toFixed(1) + 'kg';

    const stats = {
      totalItems,
      expiringSoon,
      wastePrevented,
      estimatedValue: '$' + estimatedValue.toFixed(2),
    };

    return NextResponse.json(stats);
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}