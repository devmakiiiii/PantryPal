import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { expiryReminders, recipeSuggestions, sustainabilityTips } = await request.json();

    await db.updateNotifications(user.id, {
      expiryReminders: expiryReminders ?? (user as any).expiryReminders ?? true,
      recipeSuggestions: recipeSuggestions ?? (user as any).recipeSuggestions ?? true,
      sustainabilityTips: sustainabilityTips ?? (user as any).sustainabilityTips ?? false,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}