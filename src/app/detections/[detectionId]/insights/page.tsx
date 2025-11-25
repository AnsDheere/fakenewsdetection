import Link from 'next/link';
import Image from 'next/image';
import { notFound, redirect } from 'next/navigation';
import { fetchCurrentUser } from '@/lib/auth';
import { getBaseUrl } from '@/lib/config';
import { DetectionResponse } from '@/types/detection';

const fetchDetection = async (id: string) => {
  const response = await fetch(`${getBaseUrl()}/api/detections/${id}`, {
    cache: 'no-store',
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Failed to load detection insights');
  }

  return (await response.json()) as DetectionResponse;
};

const formatStringArray = (value: unknown): string[] =>
  Array.isArray(value)
    ? (value.filter((item) => typeof item === 'string') as string[])
    : [];

const InsightsPage = async ({
  params,
}: {
  params: { detectionId: string };
}) => {
  const user = await fetchCurrentUser();
  if (!user) {
    redirect('/');
  }

  const data = await fetchDetection(params.detectionId);
  if (!data?.detection) {
    notFound();
  }

  const detection = data.detection;
  const verdict = detection.aiVerdict ?? 'PENDING';
  const confidence = detection.aiConfidence ?? detection.score ?? 0;
  const explanation =
    detection.aiExplanation ??
    (typeof detection.result === 'string' ? detection.result : '');
  const summary = detection.aiSummary;
  const riskAssessment = detection.aiRiskAssessment;
  const evidenceQuality = detection.aiEvidenceQuality;
  const regionalRelevance = detection.aiRegionalRelevance;
  const sources = formatStringArray(detection.aiSources);
  const keyPoints = formatStringArray(detection.aiKeyPoints);
  const recommendation = detection.aiRecommendation;
  const metaInput = (detection.analysisMeta as {
    input?: {
      description?: string;
      region?: string;
      location?: string;
      fileDescriptions?: string[];
    };
    analyzedAt?: string;
  })?.input;
  const analyzedAt = (
    detection.analysisMeta as { analyzedAt?: string } | null
  )?.analyzedAt;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="space-y-2">
          <Link
            href={`/detections/${detection.id}`}
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800 underline"
          >
            ← Back to detection
          </Link>
          <h1 className="text-3xl font-semibold text-gray-800">
            AI Analytics Overview
          </h1>
          <p className="text-gray-600">
            Deep dive into Gemini&apos;s reasoning, evidence and risk signals for
            this submission.
          </p>
        </div>
        <Link
          href={`/detections/${detection.id}`}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          View public report
        </Link>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            AI Verdict
          </p>
          <p
            className={`mt-2 text-2xl font-semibold ${
              verdict === 'FAKE'
                ? 'text-red-600'
                : verdict === 'REAL'
                ? 'text-green-600'
                : 'text-gray-700'
            }`}
          >
            {verdict}
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Confidence score: {confidence}%
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            Primary Region
          </p>
          <p className="mt-2 text-xl font-semibold text-gray-800">
            {detection.region}
          </p>
          {detection.location && (
            <p className="mt-1 text-sm text-gray-500">{detection.location}</p>
          )}
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            Last analyzed
          </p>
          <p className="mt-2 text-xl font-semibold text-gray-800">
            {analyzedAt
              ? new Date(analyzedAt).toLocaleString()
              : new Date(detection.updatedAt).toLocaleString()}
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-lg font-semibold text-gray-800">AI Summary</h2>
          <p className="text-gray-700 leading-relaxed">
            {summary ||
              'Gemini did not provide a dedicated summary for this submission.'}
          </p>
          {recommendation && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <p className="text-sm font-semibold text-blue-800">
                Recommendation
              </p>
              <p className="text-blue-700 text-sm mt-2">{recommendation}</p>
            </div>
          )}
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">Risk Signals</h2>
          <div className="space-y-3 text-sm">
            <div>
              <p className="font-semibold text-gray-700">Risk Assessment</p>
              <p className="text-gray-600">
                {riskAssessment || 'No explicit risk factors provided.'}
              </p>
            </div>
            <div>
              <p className="font-semibold text-gray-700">Evidence Quality</p>
              <p className="text-gray-600">
                {evidenceQuality || 'Not rated'}
              </p>
            </div>
            <div>
              <p className="font-semibold text-gray-700">Regional Relevance</p>
              <p className="text-gray-600">
                {regionalRelevance || 'Region/location linkage not specified.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">
            Supporting Evidence
          </h2>
          {keyPoints.length > 0 ? (
            <ul className="space-y-2 text-sm text-gray-700">
              {keyPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-green-600 mt-0.5">•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">
              No key points extracted from Gemini response.
            </p>
          )}
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">
            Referenced Sources
          </h2>
          {sources.length > 0 ? (
            <ul className="space-y-2 text-sm text-gray-700">
              {sources.map((source, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">↗</span>
                  <span>{source}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">
              Gemini did not cite specific sources.
            </p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">
            Submission Details
          </h2>
          <span className="text-xs rounded-full bg-gray-100 px-3 py-1 text-gray-600">
            Report #{detection.id.slice(0, 8)}
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 text-sm text-gray-700">
          <div>
            <p className="font-semibold text-gray-600">Description</p>
            <p className="mt-1">{detection.description}</p>
          </div>
          <div>
            <p className="font-semibold text-gray-600">AI Explanation</p>
            <p className="mt-1 text-gray-700">
              {explanation || 'No explanation returned.'}
            </p>
          </div>
          <div>
            <p className="font-semibold text-gray-600">Region</p>
            <p className="mt-1">{detection.region}</p>
          </div>
          {detection.location && (
            <div>
              <p className="font-semibold text-gray-600">Location</p>
              <p className="mt-1">{detection.location}</p>
            </div>
          )}
          {metaInput?.fileDescriptions &&
            metaInput.fileDescriptions.length > 0 && (
              <div className="md:col-span-2">
                <p className="font-semibold text-gray-600">File notes</p>
                <ul className="mt-1 list-disc list-inside text-gray-700">
                  {metaInput.fileDescriptions.map((desc, idx) => (
                    <li key={idx}>{desc || 'No description provided.'}</li>
                  ))}
                </ul>
              </div>
            )}
        </div>
      </section>

      {detection.photos.length > 0 && (
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">
              Image Evidence
            </h2>
            <span className="text-xs text-gray-500">
              {detection.photos.length} file(s)
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {detection.photos.map((photo) => (
              <div
                key={photo}
                className="relative h-48 overflow-hidden rounded-lg border border-gray-200"
              >
                <Image
                  src={photo}
                  alt="Evidence"
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default InsightsPage;

