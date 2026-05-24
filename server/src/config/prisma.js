import { PrismaClient } from '@prisma/client';

// Singleton pattern for Prisma client
let prisma;

export const getPrismaClient = () => {
  if (!prisma) {
    prisma = new PrismaClient();
  }
  return prisma;
};

export default getPrismaClient();
