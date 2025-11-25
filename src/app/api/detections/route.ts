import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { fetchCurrentUser } from '@/lib/auth';
import { errorResponse, json } from '@/lib/http';
import { preflight } from '@/lib/cors';
import { analyzeNewsWithGemini } from '@/lib/gemini';

const ensureUploadsDir = async () => {
  const uploadsPath = join(process.cwd(), 'public', 'uploads');
  await mkdir(uploadsPath, { recursive: true });
  return uploadsPath;
};

const parsePhotos = (photos?: string | null): string[] =>
  photos ? JSON.parse(photos) : [];

export async function OPTIONS() {
  return preflight();
}

export async function GET(request: NextRequest) {
  try {
    const {
      searchParams,
    } = request.nextUrl;

    const conditionParam = searchParams.get('condition') ?? undefined;
    const condition =
      conditionParam && ['FALID', 'FECK'].includes(conditionParam)
        ? (conditionParam as 'FALID' | 'FECK')
        : undefined;
    const region = searchParams.get('region') ?? undefined;
    const location = searchParams.get('location') ?? undefined;
    const minScore = searchParams.get('minScore') ?? undefined;
    const maxScore = searchParams.get('maxScore') ?? undefined;
    const page = parseInt(searchParams.get('page') ?? '1', 10);
    const limit = parseInt(searchParams.get('limit') ?? '20', 10);

    const whereClause: Prisma.DetectionWhereInput = {};

    if (condition) {
      whereClause.condition = condition;
    }

    if (region) {
      whereClause.region = {
        contains: region,
        mode: 'insensitive',
      } as Prisma.StringFilter<'Detection'>;
    }

    if (location) {
      whereClause.location = {
        contains: location,
        mode: 'insensitive',
      } as Prisma.StringNullableFilter<'Detection'>;
    }

    if (minScore || maxScore) {
      whereClause.score = {};
      if (minScore) {
        whereClause.score.gte = parseInt(minScore, 10);
      }
      if (maxScore) {
        whereClause.score.lte = parseInt(maxScore, 10);
      }
    }

    const skip = (page - 1) * limit;

    const [detections, totalCount] = await Promise.all([
      prisma.detection.findMany({
        where: whereClause,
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
          owner: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              profilePicUrl: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.detection.count({ where: whereClause }),
    ]);

    const payload = detections.map((detection) => ({
      ...detection,
      photos: parsePhotos(detection.photos),
    }));

    return json({
      detections: payload,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error('Get detections error:', error);
    return errorResponse('Failed to fetch detections', 500, {
      message: 'Unable to retrieve detection listings',
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await fetchCurrentUser();

    if (!currentUser) {
      return errorResponse('Authentication required', 401, {
        message: 'Please log in to access this resource',
      });
    }

    const body = await request.json();
    const {
      description,
      photos,
      fileDescriptions,
      condition,
      region,
      location,
    } = body;

    if (!description || !condition || !region) {
      return errorResponse('Missing required fields', 400, {
        message: 'Description, condition, and region are required',
      });
    }

    const validConditions = ['FALID', 'FECK'];
    if (!validConditions.includes(condition)) {
      return errorResponse('Invalid detection condition', 400, {
        message: 'Condition must be either FALID or FECK',
      });
    }

    let photoUrls: string | null = null;
    const imagesForAnalysis: string[] = [];

    if (photos && Array.isArray(photos)) {
      if (photos.length > 10) {
        return errorResponse('Too many photos', 400, {
          message: 'Maximum 10 photos allowed',
        });
      }

      const uploadsPath = await ensureUploadsDir();
      const processed = await Promise.all(
        photos.map(async (imageBase64: string) => {
          if (!imageBase64.includes(',')) {
            throw new Error('Invalid image format');
          }
          const [meta, data] = imageBase64.split(',');
          const buffer = Buffer.from(data, 'base64');
          const extension = meta.includes('png') ? 'png' : 'jpg';
          const fileName = `${randomUUID()}.${extension}`;
          const filePath = join(uploadsPath, fileName);
          await writeFile(filePath, buffer);
          const url = `/uploads/${fileName}`;
          // Store base64 for Gemini analysis
          imagesForAnalysis.push(imageBase64);
          return url;
        }),
      );

      photoUrls = JSON.stringify(processed);
    }

    // Analyze with Gemini API
    let analysisResult: string | null = null;
    let aiScore = 0;
    let aiCondition: 'FALID' | 'FECK' = condition;
    type StructuredResult = {
      verdict: string;
      confidence: number;
      explanation?: string;
      sources?: string[];
      keyPoints?: string[];
      recommendation?: string;
      summary?: string;
      riskAssessment?: string;
      evidenceQuality?: string;
      regionalRelevance?: string;
      input?: {
        description: string;
        region: string;
        location?: string | null;
        fileDescriptions: string[];
      };
      analyzedAt?: string;
      error?: string;
      message?: string;
    };

    let structuredResult: StructuredResult | null = null;

    try {
      const fileDescriptionsArray =
        Array.isArray(fileDescriptions) ? fileDescriptions : [];
      const geminiResult = await analyzeNewsWithGemini(
        description,
        fileDescriptionsArray,
        imagesForAnalysis,
        {
          region,
          location,
        },
      );

      // Update condition based on AI analysis
      aiCondition = geminiResult.isReal ? 'FALID' : 'FECK';
      aiScore = geminiResult.confidence;

      // Create comprehensive result string
      structuredResult = {
        verdict: geminiResult.isReal ? 'REAL' : 'FAKE',
        confidence: geminiResult.confidence,
        explanation: geminiResult.explanation,
        sources: geminiResult.sources,
        keyPoints: geminiResult.keyPoints,
        recommendation: geminiResult.recommendation,
        summary: geminiResult.summary,
        riskAssessment: geminiResult.riskAssessment,
        evidenceQuality: geminiResult.evidenceQuality,
        regionalRelevance: geminiResult.regionalRelevance,
        input: {
          description,
          region,
          location,
          fileDescriptions: fileDescriptionsArray,
        },
        analyzedAt: new Date().toISOString(),
      };

      analysisResult = JSON.stringify(structuredResult);
    } catch (error) {
      console.error('Gemini analysis error:', error);
      // Continue without AI analysis if it fails
      structuredResult = {
        verdict: 'PENDING',
        confidence: 0,
        explanation: 'AI analysis unavailable',
        error: 'AI analysis unavailable',
        message:
          error instanceof Error
            ? error.message
            : 'Failed to analyze with AI',
      };
      analysisResult = JSON.stringify(structuredResult);
    }

    const detection = await prisma.detection.create({
      data: {
        description,
        photos: photoUrls ?? '',
        condition: aiCondition,
        region,
        location: location || null,
        score: aiScore,
        result: analysisResult,
        aiVerdict:
          structuredResult && structuredResult.verdict
            ? (structuredResult.verdict as 'REAL' | 'FAKE' | 'PENDING')
            : 'PENDING',
        aiConfidence: aiScore,
        aiExplanation:
          structuredResult && structuredResult.explanation
            ? structuredResult.explanation
            : null,
        aiRecommendation:
          structuredResult && structuredResult.recommendation
            ? structuredResult.recommendation
            : null,
        aiSummary:
          structuredResult && structuredResult.summary
            ? structuredResult.summary
            : null,
        aiRiskAssessment:
          structuredResult && structuredResult.riskAssessment
            ? structuredResult.riskAssessment
            : null,
        aiEvidenceQuality:
          structuredResult && structuredResult.evidenceQuality
            ? structuredResult.evidenceQuality
            : null,
        aiRegionalRelevance:
          structuredResult && structuredResult.regionalRelevance
            ? structuredResult.regionalRelevance
            : null,
        aiSources: structuredResult?.sources ?? [],
        aiKeyPoints: structuredResult?.keyPoints ?? [],
        analysisMeta: structuredResult,
        ownerId: currentUser.id,
      },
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
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            profilePicUrl: true,
          },
        },
      },
    });

    return json(
      {
        message: 'Detection created successfully',
        detection,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('Create detection error:', error);

    if (error instanceof Error && error.message === 'Invalid image format') {
      return errorResponse('Invalid image format', 400, {
        message: 'Please provide valid base64 encoded images',
      });
    }

    return errorResponse('Failed to create detection', 500, {
      message: 'Unable to create detection',
    });
  }
}

