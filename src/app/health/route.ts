import { prisma } from '@/lib/prisma';
import { json, errorResponse } from '@/lib/http';
import { preflight } from '@/lib/cors';

export async function OPTIONS() {
  return preflight();
}

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return json({
      status: 'OK',
      message: `newsdetection-${process.env.REPLICA_NAME ?? 'node'}:${
        process.env.BACKEND_VERSION ?? '1.0'
      } is running`,
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Health check failed:', error);
    return errorResponse('Service unhealthy', 500, {
      database: 'disconnected',
      message: 'Service unhealthy',
      timestamp: new Date().toISOString(),
    });
  }
}

