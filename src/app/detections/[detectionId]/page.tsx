import Image from 'next/image';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getBaseUrl } from '@/lib/config';
import { DetectionResponse } from '@/types/detection';
import { fetchCurrentUser } from '@/lib/auth';

const fetchDetection = async (id: string) => {
  const response = await fetch(`${getBaseUrl()}/api/detections/${id}`, {
    cache: 'no-store',
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Failed to load detection');
  }

  return (await response.json()) as DetectionResponse;
};

const DetailsPage = async ({ params }: { params: { detectionId: string } }) => {
  // Check authentication - redirect to home if not authenticated
  const user = await fetchCurrentUser();
  if (!user) {
    redirect('/');
  }

  const data = await fetchDetection(params.detectionId);

  if (!data?.detection) {
    notFound();
  }

  const detection = data.detection;
  const isFake = detection.condition === 'FECK';

  // Parse analysis result
  let analysis: any = null;
  if (detection.result) {
    try {
      analysis = JSON.parse(detection.result);
    } catch (e) {
      // If not JSON, treat as plain text
      analysis = { explanation: detection.result };
    }
  }

  const verdict = analysis?.verdict || (isFake ? 'FAKE' : 'REAL');
  const confidence = analysis?.confidence || detection.score || 0;
  const isReal = verdict === 'REAL';

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8">
      <Link
        href="/detections"
        className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800 underline"
      >
        ← All detections
      </Link>

      <header className="space-y-3">
        <div className="flex items-center gap-3">
          <span
            className={`text-sm font-semibold px-4 py-2 rounded-lg ${
              isReal
                ? 'bg-green-100 text-green-700 border-2 border-green-300'
                : 'bg-red-100 text-red-700 border-2 border-red-300'
            }`}
          >
            {isReal ? '✓ REAL NEWS' : '✗ FAKE NEWS'}
          </span>
          <span className="text-sm text-gray-500">
            Report #{detection.id.slice(0, 6)}
          </span>
          {confidence > 0 && (
            <span className="text-sm font-medium text-gray-600">
              Confidence: {confidence}%
            </span>
          )}
        </div>
        <h1 className="text-4xl font-semibold text-gray-800">
          Detection Analysis
        </h1>
        <p className="text-lg text-gray-600">{detection.description}</p>
      </header>

      {/* AI Analysis Results */}
      {analysis && (
        <section className="rounded-lg border-2 border-gray-200 bg-white p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-2xl">🤖</span>
            AI Analysis Results
          </h2>

          {analysis.error ? (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
              <p className="text-sm text-yellow-800">
                <strong>Analysis Status:</strong> {analysis.message || analysis.error}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Verdict */}
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-700">Verdict:</span>
                  <span
                    className={`font-bold text-lg ${
                      isReal ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {verdict}
                  </span>
                </div>
                {confidence > 0 && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                      <span>Confidence Level</span>
                      <span className="font-medium">{confidence}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          isReal ? 'bg-green-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${confidence}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              {/* Explanation */}
              {analysis.explanation && (
                <div className="rounded-lg border border-gray-200 bg-white p-4">
                  <h3 className="font-semibold text-gray-700 mb-2">
                    Detailed Explanation:
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    {analysis.explanation}
                  </p>
                </div>
              )}

              {/* Key Points */}
              {analysis.keyPoints && analysis.keyPoints.length > 0 && (
                <div className="rounded-lg border border-gray-200 bg-white p-4">
                  <h3 className="font-semibold text-gray-700 mb-3">
                    Key Points:
                  </h3>
                  <ul className="space-y-2">
                    {analysis.keyPoints.map((point: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 text-gray-700">
                        <span className="text-green-600 font-bold mt-1">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Sources */}
              {analysis.sources && analysis.sources.length > 0 && (
                <div className="rounded-lg border border-gray-200 bg-white p-4">
                  <h3 className="font-semibold text-gray-700 mb-3">
                    Referenced Sources:
                  </h3>
                  <ul className="space-y-1">
                    {analysis.sources.map((source: string, idx: number) => (
                      <li
                        key={idx}
                        className="text-sm text-gray-600 flex items-center gap-2"
                      >
                        <span className="text-blue-500">→</span>
                        <span>{source}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendation */}
              {analysis.recommendation && (
                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                  <h3 className="font-semibold text-blue-800 mb-2">
                    Recommendation:
                  </h3>
                  <p className="text-blue-700">{analysis.recommendation}</p>
                </div>
              )}

              {analysis.analyzedAt && (
                <p className="text-xs text-gray-500 text-right">
                  Analyzed at: {new Date(analysis.analyzedAt).toLocaleString()}
                </p>
              )}
            </div>
          )}
        </section>
      )}

      <section className="grid gap-6 md:grid-cols-[2fr,1fr]">
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
            Detection Information
          </h2>
          <div className="space-y-4 text-sm text-gray-700">
            <div>
              <span className="font-medium">Region:</span> {detection.region}
            </div>
            {detection.location && (
              <div>
                <span className="font-medium">Location:</span> {detection.location}
              </div>
            )}
            <div>
              <span className="font-medium">Condition:</span>{' '}
              <span
                className={`font-semibold ${
                  isFake ? 'text-red-600' : 'text-green-600'
                }`}
              >
                {detection.condition}
              </span>
            </div>
            <div>
              <span className="font-medium">Created:</span>{' '}
              {new Date(detection.createdAt).toLocaleString()}
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
            Submitted By
          </h2>
          <div className="space-y-1">
            <p className="text-xl font-semibold text-gray-800">
              {detection.owner
                ? `${detection.owner.firstName} ${detection.owner.lastName}`
                : 'Unknown user'}
            </p>
            <p className="text-sm text-gray-600">{detection.owner?.email}</p>
            <p className="text-sm text-gray-600">{detection.owner?.phoneNumber}</p>
          </div>
        </div>
      </section>

      {detection.photos.length > 0 ? (
        <section>
          <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
            Submitted Media
          </h2>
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
      ) : (
        <section className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-10 text-center text-gray-500">
          No files uploaded for this detection.
        </section>
      )}
    </div>
  );
};

export default DetailsPage;
