import { destroySession } from '@/lib/session';
import { errorResponse, json } from '@/lib/http';
import { preflight } from '@/lib/cors';

export async function OPTIONS() {
  return preflight();
}

export async function POST() {
  try {
    await destroySession();
    return json({
      message: 'Logout successful',
    });
  } catch (error) {
    console.error('Logout error:', error);
    return errorResponse('Logout failed', 500, {
      message: 'Failed to logout user',
    });
  }
}

