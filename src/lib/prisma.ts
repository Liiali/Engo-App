import { PrismaClient } from '@prisma/client';

  let prismaClient: PrismaClient | null = null;
  let isDbDown = false;
  let lastFailureTime = 0;
  const FAILURE_RETRY_MS = 60000; // 1 minute

  export function getPrisma(): PrismaClient {
    if (isDbDown && Date.now() - lastFailureTime < FAILURE_RETRY_MS) {
      throw new Error("Database is currently unreachable (cached)");
    }

    if (!prismaClient) {
      if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL is not set");
      }
      
      // Reduce timeout to 2s for "lightning fast" fallback
      let url = process.env.DATABASE_URL;
      if (!url.includes("connect_timeout=")) {
        url += url.includes("?") ? "&connect_timeout=2" : "?connect_timeout=2";
      }
      
      prismaClient = new PrismaClient({
        datasources: {
          db: {
            url: url
          }
        }
      });

      // Wrap the client to detect failures
      const original$connect = prismaClient.$connect.bind(prismaClient);
      prismaClient.$connect = async () => {
        try {
          return await original$connect();
        } catch (e) {
          isDbDown = true;
          lastFailureTime = Date.now();
          throw e;
        }
      };
    }
    return prismaClient;
  }
