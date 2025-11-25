import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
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
    throw new Error('Failed to load detection');
  }

  return (await response.json()) as DetectionResponse;
};

const DetailsPage = async ({ params }: { params: { detectionId: string } }) => {
  const data = await fetchDetection(params.detectionId);

  if (!data?.detection) {
    notFound();
  }

  const detection = data.detection;
  const isFake = detection.condition === 'FECK';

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
          <span className={`text-xs font-semibold px-3 py-1 rounded ${
            isFake ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
          }`}>
            {isFake ? 'Fake News' : 'Real News'}
          </span>
          <span className="text-sm text-gray-500">
            Report #{detection.id.slice(0, 6)}
          </span>
        </div>
        <h1 className="text-4xl font-semibold text-gray-800">
          Detection Details
        </h1>
        <p className="text-lg text-gray-600">{detection.description}</p>
      </header>

      <section className="grid gap-6 md:grid-cols-[2fr,1fr]">
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
            Analysis
          </h2>
          <div className="space-y-4 text-sm text-gray-700">
            <div>
              <span className="font-medium">Score:</span>{' '}
              <span className="font-semibold text-gray-800">{detection.score}</span>
            </div>
            <div>
              <span className="font-medium">Region:</span> {detection.region}
            </div>
            {detection.location && (
              <div>
                <span className="font-medium">Location:</span> {detection.location}
              </div>
            )}
            <div>
              <span className="font-medium">Result:</span>{' '}
              {detection.result ? (
                <span className="font-semibold text-gray-800">
                  {detection.result}
                </span>
              ) : (
                <span className="text-gray-500">Pending human validation</span>
              )}
            </div>
            <div>
              <span className="font-medium">Accuracy:</span>{' '}
              <span className="font-semibold text-green-600">92%</span>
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
