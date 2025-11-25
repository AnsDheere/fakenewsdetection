export type DetectionOwner = {
  id: string;
  firstName: string;
  lastName: string;
  profilePicUrl: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  bio?: string | null;
};

export type DetectionAnalysis = {
  verdict: 'REAL' | 'FAKE' | 'PENDING';
  confidence: number;
  explanation: string;
  sources: string[];
  keyPoints: string[];
  recommendation: string;
  analyzedAt?: string;
  error?: string;
  message?: string;
  summary?: string;
  riskAssessment?: string;
  evidenceQuality?: string;
  regionalRelevance?: string;
};

export type Detection = {
  id: string;
  description: string;
  photos: string[];
  result: string | null;
  analysis?: DetectionAnalysis | null;
  score: number;
  condition: 'FALID' | 'FECK';
  region: string;
  location: string | null;
  aiVerdict?: 'REAL' | 'FAKE' | 'PENDING';
  aiConfidence?: number;
  aiExplanation?: string | null;
  aiRecommendation?: string | null;
  aiSummary?: string | null;
  aiRiskAssessment?: string | null;
  aiEvidenceQuality?: string | null;
  aiRegionalRelevance?: string | null;
  aiSources?: string[] | null;
  aiKeyPoints?: string[] | null;
  analysisMeta?: unknown;
  createdAt: string;
  updatedAt: string;
  owner?: DetectionOwner | null;
};

export type DetectionResponse = {
  detection: Detection;
};

export type DetectionListResponse = {
  detections: Detection[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

