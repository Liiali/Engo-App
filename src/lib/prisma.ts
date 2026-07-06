import { PrismaClient } from '@prisma/client';

let prismaClient: PrismaClient | null = null;
let isDbDown = false;
let lastFailureTime = 0;
const FAILURE_RETRY_MS = 180000; // 3 minutes cache for database downtime

export function markDbDown() {
  if (!isDbDown) {
    console.warn("[Prisma Proxy] Database connection failure detected. Bypassing database queries and using JSON fallback.");
  }
  isDbDown = true;
  lastFailureTime = Date.now();
}

export function isDatabaseDown(): boolean {
  if (isDbDown && Date.now() - lastFailureTime < FAILURE_RETRY_MS) {
    return true;
  }
  isDbDown = false; // Reset if cache expired
  return false;
}

function createProxy(target: any): any {
  return new Proxy(target, {
    get(modelTarget, prop) {
      const originalValue = modelTarget[prop];
      if (typeof originalValue === 'function') {
        return function (this: any, ...args: any[]) {
          try {
            const result = originalValue.apply(this, args);
            if (result instanceof Promise) {
              return result.catch((err: any) => {
                const errMsg = String(err.message || err).toLowerCase();
                if (
                  errMsg.includes("can't reach database") ||
                  errMsg.includes("connection") ||
                  errMsg.includes("timeout") ||
                  errMsg.includes("reachability") ||
                  errMsg.includes("p1001") ||
                  errMsg.includes("p1002") ||
                  errMsg.includes("p1003") ||
                  errMsg.includes("unreachable")
                ) {
                  markDbDown();
                }
                throw err;
              });
            }
            return result;
          } catch (err: any) {
            const errMsg = String(err.message || err).toLowerCase();
            if (
              errMsg.includes("can't reach database") ||
              errMsg.includes("connection") ||
              errMsg.includes("timeout") ||
              errMsg.includes("reachability") ||
              errMsg.includes("p1001") ||
              errMsg.includes("p1002") ||
              errMsg.includes("p1003") ||
              errMsg.includes("unreachable")
            ) {
              markDbDown();
            }
            throw err;
          }
        };
      }
      if (originalValue !== null && typeof originalValue === 'object') {
        return createProxy(originalValue);
      }
      return originalValue;
    }
  });
}

export function getPrisma(): PrismaClient {
  if (isDatabaseDown()) {
    throw new Error("Database is currently unreachable (cached offline mode)");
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
    
    const client = new PrismaClient({
      datasources: {
        db: {
          url: url
        }
      }
    });

    // Wrap the client in a Proxy to automatically catch and cache connectivity issues
    prismaClient = createProxy(client);
  }
  return prismaClient;
}

