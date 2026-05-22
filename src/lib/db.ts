import { PrismaClient } from '../generated/prisma';
import { User, PantryItem } from '../types';

declare global {
  var prisma: PrismaClient | undefined;
}

const globalForPrisma = globalThis;

const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export { prisma };

export const db = {
 createUser: async (user: User) => {
     return prisma.user.create({
       data: {
         id: user.id,
         email: user.email,
         passwordHash: user.passwordHash,
         firstName: user.firstName,
         middleName: user.middleName ?? undefined,
         lastName: user.lastName,
       },
     });
   },

  findUserByEmail: async (email: string): Promise<User | null> => {
    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) return null;
    return {
      ...user,
      middleName: user.middleName ?? undefined,
    } as User;
  },

  findUserById: async (id: string): Promise<User | null> => {
    const user = await prisma.user.findUnique({
      where: { id },
    });
    if (!user) return null;
    return {
      ...user,
      middleName: user.middleName ?? undefined,
    } as User;
  },

 updateUser: async (id: string, updates: { firstName?: string; lastName?: string; email?: string }) => {
    return prisma.user.update({
      where: { id },
      data: updates,
    });
  },

 updateNotifications: async (id: string, notifications: { expiryReminders?: boolean; recipeSuggestions?: boolean; sustainabilityTips?: boolean }) => {
    return prisma.user.update({
      where: { id },
      data: notifications,
    });
  },

 changePassword: async (id: string, passwordHash: string) => {
    return prisma.user.update({
      where: { id },
      data: { passwordHash },
    });
  },

 deleteUser: async (id: string) => {
    return prisma.user.delete({
      where: { id },
    });
  },

  createItem: async (item: PantryItem) => {
    return prisma.pantryItem.create({
      data: {
        id: item.id,
        userId: item.userId,
        name: item.name,
        category: item.category,
        expiryDate: item.expiryDate,
        createdAt: item.createdAt,
      },
    });
  },

  findItemsByUserId: async (userId: string): Promise<PantryItem[]> => {
    const items = await prisma.pantryItem.findMany({
      where: { userId },
    });
    return items as PantryItem[];
  },

  findItemById: async (id: string): Promise<PantryItem | null> => {
    const item = await prisma.pantryItem.findUnique({
      where: { id },
    });
    return item as PantryItem | null;
  },

  deleteItem: async (id: string) => {
    return prisma.pantryItem.delete({
      where: { id },
    });
  },

  updateItem: async (id: string, updates: Partial<Omit<PantryItem, 'id' | 'userId' | 'createdAt'>>) => {
    return prisma.pantryItem.update({
      where: { id },
      data: updates,
    });
  },
};