import { jwtVerify, SignJWT } from 'jose';
import { db } from './db';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'pantry-pal-secret-key-change-in-production'
);

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 10);
};

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const createToken = async (userId: string): Promise<string> => {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
  return token;
};

export const verifyToken = async (token: string): Promise<string | null> => {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload.userId as string;
  } catch {
    return null;
  }
};

export const getCurrentUser = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth-token')?.value;
  
  if (!token) return null;
  
  const userId = await verifyToken(token);
  if (!userId) return null;
  
  const user = await db.findUserById(userId);
  if (!user) return null;
  
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    middleName: user.middleName,
    lastName: user.lastName,
    expiryReminders: (user as any).expiryReminders ?? true,
    recipeSuggestions: (user as any).recipeSuggestions ?? true,
    sustainabilityTips: (user as any).sustainabilityTips ?? false,
  };
};