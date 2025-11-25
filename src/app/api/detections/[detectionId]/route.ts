import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { fetchCurrentUser } from '@/lib/auth';
import { errorResponse, json } from '@/lib/http';
import { preflight } from '@/lib/cors';

const parsePhotos = (photos?: string | null): string[] =>
  photos ? JSON.parse(photos) : [];

export async function OPTIONS() {
  return preflight();
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ detectionId: string }> },
) {
  try {
    const { detectionId } = await context.params;

    const detection = await prisma.detection.findUnique({
      where: { id: detectionId },
      select: {
        id: true,
        description: true,
        photos: true,
        result: true,
        score: true,
        condition: true,
        aiVerdict: true,
        aiConfidence: true,
        aiExplanation: true,
        aiRecommendation: true,
        aiSummary: true,
        aiRiskAssessment: true,
        aiEvidenceQuality: true,
        aiRegionalRelevance: true,
        aiSources: true,
        aiKeyPoints: true,
        analysisMeta: true,
        region: true,
        location: true,
        createdAt: true,
        updatedAt: true,
        ownerId: true,
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phoneNumber: true,
            profilePicUrl: true,
            bio: true,
          },
        },
      },
    });

    if (!detection) {
      return errorResponse('Detection not found', 404, {
        message: 'The requested detection does not exist',
      });
    }

    return json({
      detection: { ...detection, photos: parsePhotos(detection.photos) },
    });
  } catch (error) {
    console.error('Get detection error:', error);
    return errorResponse('Failed to fetch detection', 500, {
      message: 'Unable to retrieve detection details',
    });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ detectionId: string }> },
) {
  try {
    const { detectionId } = await context.params;
    const currentUser = await fetchCurrentUser();

    if (!currentUser) {
      return errorResponse('Authentication required', 401, {
        message: 'Please log in to access this resource',
      });
    }

    const detection = await prisma.detection.findUnique({
      where: { id: detectionId },
      select: { ownerId: true },
    });

    if (!detection) {
      return errorResponse('Detection not found', 404, {
        message: 'The requested detection does not exist',
      });
    }

    if (detection.ownerId !== currentUser.id) {
      return errorResponse('Access denied', 403, {
        message: 'You can only delete your own detections',
      });
    }

    await prisma.detection.delete({
      where: { id: detectionId },
    });

    return json({
      message: 'Detection deleted successfully',
    });
  } catch (error) {
    console.error('Delete detection error:', error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      return errorResponse('Detection not found', 404, {
        message: 'The detection was already deleted or does not exist',
      });
    }

    return errorResponse('Failed to delete detection', 500, {
      message: 'Unable to delete detection',
    });
  }
}

