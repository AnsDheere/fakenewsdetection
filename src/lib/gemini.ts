import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.warn('GEMINI_API_KEY is not set. Gemini analysis will be disabled.');
}

const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

export type GeminiAnalysisResult = {
  isReal: boolean;
  confidence: number;
  explanation: string;
  sources: string[];
  keyPoints: string[];
  recommendation: string;
};

export async function analyzeNewsWithGemini(
  description: string,
  fileDescriptions: string[] = [],
  images: string[] = [],
): Promise<GeminiAnalysisResult> {
  if (!genAI) {
    throw new Error('Gemini API key is not configured');
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

  // Build the prompt
  let prompt = `You are an expert fact-checker and news verification specialist. Analyze the following news content and determine if it's REAL or FAKE.

NEWS CONTENT TO ANALYZE:
${description}

`;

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

2. Provide a comprehensive analysis with:
   - Clear verdict: Is this news REAL or FAKE?
   - Confidence level (0-100%)
   - Detailed explanation of your reasoning
   - Key points that support your conclusion
   - Recommendation for users

3. Format your response as JSON with the following structure:
{
  "isReal": true/false,
  "confidence": 85,
  "explanation": "Detailed explanation of why this is real or fake...",
  "sources": ["Source 1", "Source 2"],
  "keyPoints": ["Point 1", "Point 2", "Point 3"],
  "recommendation": "Recommendation for the user..."
}

IMPORTANT: 
- Be thorough and objective
- Consider all available information
- If uncertain, indicate lower confidence
- Provide actionable insights
- Focus on verifiable facts`;

  try {
    // If we have images, use multimodal analysis
    if (images.length > 0) {
      const imageParts = images.map((base64) => {
        // Remove data URL prefix if present
        const base64Data = base64.includes(',') ? base64.split(',')[1] : base64;
        return {
          inlineData: {
            data: base64Data,
            mimeType: base64.includes('png') ? 'image/png' : 'image/jpeg',
          },
        };
      });

      const result = await model.generateContent([prompt, ...imageParts]);
      const response = await result.response;
      const text = response.text();

      return parseGeminiResponse(text);
    } else {
      // Text-only analysis
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return parseGeminiResponse(text);
    }
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error(
      `Failed to analyze news with Gemini: ${
        error instanceof Error ? error.message : 'Unknown error'
      }`,
    );
  }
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

