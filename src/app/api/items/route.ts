import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { randomUUID } from 'crypto';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const items = await db.findItemsByUserId(user.id);
    return NextResponse.json(items);
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, category, expiryDate } = await request.json();

    if (!name || !category || !expiryDate) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const item = {
      id: randomUUID(),
      userId: user.id,
      name,
      category,
      expiryDate,
      createdAt: new Date(),
    };

    const createdItem = await db.createItem(item);

    return NextResponse.json(createdItem, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}