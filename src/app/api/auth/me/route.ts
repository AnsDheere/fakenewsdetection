import { fetchCurrentUser } from '@/lib/auth';
import { errorResponse, json } from '@/lib/http';
import { preflight } from '@/lib/cors';

export async function OPTIONS() {
  return preflight();
}

export async function GET() {
  try {
    const user = await fetchCurrentUser();

    if (!user) {
      return errorResponse('Authentication required', 401, {
        message: 'Please log in to access this resource',
      });
    }

    return json({ user });
  } catch (error) {
    console.error('Get current user error:', error);
    return errorResponse('Failed to fetch user', 500, {
      message: 'Unable to retrieve user information',
    });
  }
}

