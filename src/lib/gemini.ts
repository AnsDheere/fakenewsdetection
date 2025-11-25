import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY =
  process.env.GEMINI_API_KEY ||
  process.env.GOOGLE_API_KEY ||
  process.env.GOOGLE_AI_API_KEY;

if (!GEMINI_API_KEY) {
  console.warn(
    'Gemini API key is missing. Set GEMINI_API_KEY or GOOGLE_API_KEY in .env.',
  );
}

const DEFAULT_MODEL = process.env.GEMINI_MODEL ?? 'gemini-1.5-pro-latest';

const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

type GeminiMetadata = {
  region?: string;
  location?: string | null;
};

export type GeminiAnalysisResult = {
  isReal: boolean;
  confidence: number;
  explanation: string;
  sources: string[];
  keyPoints: string[];
  recommendation: string;
  summary?: string;
  riskAssessment?: string;
  evidenceQuality?: string;
  regionalRelevance?: string;
};

export async function analyzeNewsWithGemini(
  description: string,
  fileDescriptions: string[] = [],
  images: string[] = [],
  metadata: GeminiMetadata = {},
): Promise<GeminiAnalysisResult> {
  if (!genAI) {
    throw new Error('Gemini API key is not configured');
  }

  const model = genAI.getGenerativeModel({ model: DEFAULT_MODEL });

  // Build the prompt
  let prompt = `You are an expert fact-checker and news verification specialist. Analyze the following news content and determine if it's REAL or FAKE.

NEWS CONTENT TO ANALYZE:
${description}

`;

  if (metadata.region || metadata.location) {
    prompt += `GEO CONTEXT ${
      metadata.region ? `(Region: ${metadata.region})` : ''
    } ${metadata.location ? `(Location: ${metadata.location})` : ''}\n\n`;
  }

  if (fileDescriptions.length > 0) {
    prompt += `ADDITIONAL CONTEXT FROM UPLOADED FILES:\n`;
    fileDescriptions.forEach((desc, idx) => {
      if (desc.trim()) {
        prompt += `File ${idx + 1}: ${desc}\n`;
      }
    });
    prompt += `\n`;
  }

  prompt += `INSTRUCTIONS:
1. Search your knowledge base and analyze the content for:
   - Factual accuracy
   - Source credibility
   - Logical consistency
   - Common fake news patterns (misleading headlines, manipulated images, out-of-context quotes, etc.)
   - Cross-reference with known facts and events
   - Image authenticity issues (manipulations, deepfakes, context mismatches)

2. Provide a comprehensive analysis with:
   - Clear verdict: Is this news REAL or FAKE?
   - Confidence level (0-100%)
   - Detailed explanation of your reasoning
   - Key points that support your conclusion
   - Recommendation for users
   - High-level summary of findings
   - Risk assessment (what to watch out for)
   - Evidence quality (poor, mixed, strong)
   - Regional relevance (how the claim ties to the provided region/location)

3. Format your response as JSON with the following structure:
{
  "isReal": true/false,
  "confidence": 85,
  "explanation": "Detailed explanation of why this is real or fake...",
  "sources": ["Source 1", "Source 2"],
  "keyPoints": ["Point 1", "Point 2", "Point 3"],
  "recommendation": "Recommendation for the user...",
  "summary": "Short paragraph summarizing the analysis",
  "riskAssessment": "Key risks or red flags to note",
  "evidenceQuality": "Strong | Mixed | Poor + why",
  "regionalRelevance": "Describe how the claim relates to the stated region/location"
}

IMPORTANT: 
- Be thorough and objective
- Consider all available information
- If uncertain, indicate lower confidence
- Provide actionable insights
- Focus on verifiable facts`;

  try {
    const imageParts = images
      .map((dataUrl) => buildImagePart(dataUrl))
      .filter((part): part is GeminiInlineImage => Boolean(part));

    const userParts: GeminiPart[] = [{ text: prompt }, ...imageParts];

    const result = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: userParts,
        },
      ],
      generationConfig: {
        temperature: 0.2,
        topP: 0.9,
        maxOutputTokens: 1024,
      },
    });

    const response = await result.response;
    const text = response.text();

    return parseGeminiResponse(text);
  } catch (error) {
    console.error('Gemini API error:', error);
    const hint = getModelHint(error);
    throw new Error(
      `Failed to analyze news with Gemini: ${
        error instanceof Error ? error.message : 'Unknown error'
      }${hint ? ` ${hint}` : ''}`,
    );
  }
}

type GeminiPart =
  | {
      text: string;
    }
  | GeminiInlineImage;

type GeminiInlineImage = {
  inlineData: {
    data: string;
    mimeType: string;
  };
};

function buildImagePart(imageBase64: string): GeminiInlineImage | null {
  if (!imageBase64) {
    return null;
  }

  const [metadata, payload] = imageBase64.split(',');
  if (!payload) {
    return null;
  }

  const mimeMatch = metadata?.match(/^data:([^;]+);base64$/);
  const mimeType = mimeMatch?.[1] ?? 'image/jpeg';

  return {
    inlineData: {
      data: payload,
      mimeType,
    },
  };
}

function parseGeminiResponse(text: string): GeminiAnalysisResult {
  // Try to extract JSON from the response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        isReal: parsed.isReal ?? true,
        confidence: parsed.confidence ?? 50,
        explanation: parsed.explanation || 'Analysis completed',
        sources: parsed.sources || [],
        keyPoints: parsed.keyPoints || [],
        recommendation: parsed.recommendation || 'Please verify independently',
        summary: parsed.summary,
        riskAssessment: parsed.riskAssessment,
        evidenceQuality: parsed.evidenceQuality,
        regionalRelevance: parsed.regionalRelevance,
      };
    } catch (e) {
      console.error('Failed to parse JSON from Gemini response:', e);
    }
  }

  // Fallback: parse from text
  const isRealMatch = text.match(/isReal["\s:]*true/i) || text.match(/real/i);
  const confidenceMatch = text.match(/confidence["\s:]*(\d+)/i);
  const confidence = confidenceMatch
    ? parseInt(confidenceMatch[1], 10)
    : 50;

  return {
    isReal: !!isRealMatch,
    confidence,
    explanation: text.substring(0, 500),
    sources: [],
    keyPoints: [],
    recommendation: 'Please verify independently',
  };
}

function getModelHint(error: unknown) {
  if (
    error &&
    typeof error === 'object' &&
    'status' in error &&
    (error as { status?: number }).status === 404
  ) {
    return 'Set GEMINI_MODEL=gemini-1.5-pro-latest (or another available model).';
  }
  return '';
}

