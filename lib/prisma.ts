let PrismaClient: any;
let prismaInstance: any = null;

const globalForPrisma = globalThis as unknown as {
  prisma: any;
};

function createPrismaClient() {
  if (prismaInstance) {
    return prismaInstance;
  }

  if (globalForPrisma.prisma) {
    prismaInstance = globalForPrisma.prisma;
    return prismaInstance;
  }

  try {
    // Try to import Prisma client
    const prismaModule = require('@prisma/client');
    PrismaClient = prismaModule.PrismaClient;
    
    prismaInstance = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });
    
    if (process.env.NODE_ENV !== 'production') {
      globalForPrisma.prisma = prismaInstance;
    }
    
    return prismaInstance;
  } catch (error) {
    console.warn('Prisma client not available - database features will be disabled:', error);
    // Return a mock Prisma client that fails gracefully
    prismaInstance = {
      $connect: async () => {},
      $disconnect: async () => {},
      user: {
        findUnique: async () => null,
        findMany: async () => [],
        create: async () => ({ id: 'mock' }),
      },
      mission: { findMany: async () => [], findUnique: async () => null },
      alert: { findMany: async () => [], findUnique: async () => null, create: async () => ({ id: 'mock' }) },
      task: { findMany: async () => [], findUnique: async () => null, create: async () => ({ id: 'mock' }) },
      aoi: { findMany: async () => [], findUnique: async () => null },
      division: { findMany: async () => [], findUnique: async () => null },
      auditLog: { create: async () => ({ id: 'mock' }), findMany: async () => [] },
      notification: { findMany: async () => [], create: async () => ({ id: 'mock' }) },
      missionEvent: { findMany: async () => [], create: async () => ({ id: 'mock' }) },
      alertRule: { findMany: async () => [], findUnique: async () => null },
      dataSource: { findMany: async () => [] },
    };
    return prismaInstance;
  }
}

export const prisma = createPrismaClient();

