import { fetchCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { errorResponse, json } from '@/lib/http';
import { preflight } from '@/lib/cors';

export async function OPTIONS() {
  return preflight();
}

export async function GET() {
  try {
    const currentUser = await fetchCurrentUser();

    if (!currentUser) {
      return errorResponse('Authentication required', 401, {
        message: 'Please log in to access this resource',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: currentUser.id },
      select: {
        detection: {
          select: {
            id: true,
            description: true,
            photos: true,
            result: true,
            score: true,
            condition: true,
            region: true,
            location: true,
            createdAt: true,
            updatedAt: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) {
      return errorResponse('User not found', 404, {
        message: 'User account does not exist',
      });
    }

    const detections =
      user.detection?.map((detection) => ({
        ...detection,
        photos: detection.photos ? JSON.parse(detection.photos) : [],
      })) ?? [];

    return json({ detections });
  } catch (error) {
    console.error('Get user detections error:', error);
    return errorResponse('Failed to fetch detections', 500, {
      message: 'Unable to retrieve user detections',
    });
  }
}

