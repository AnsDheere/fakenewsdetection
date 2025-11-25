import Image from 'next/image';
import Link from 'next/link';
import { Detection } from '@/types/detection';

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(value));

type Props = {
  detection: Detection;
};

export const DetectionCard = ({ detection }: Props) => {
  const primaryPhoto = detection.photos?.[0] ?? null;
  const isFake = detection.condition === 'FECK';
  
  // Parse analysis if available
  let hasAnalysis = false;
  let confidence = detection.score;
  if (detection.result) {
    try {
      const analysis = JSON.parse(detection.result);
      hasAnalysis = analysis.verdict && analysis.verdict !== 'PENDING';
      if (analysis.confidence) {
        confidence = analysis.confidence;
      }
    } catch (e) {
      // Not JSON, ignore
    }
  }
  
  return (
    <article className="flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`text-xs font-semibold px-2 py-1 rounded ${
              isFake ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
            }`}>
              {isFake ? 'Fake' : 'Real'}
            </span>
            {hasAnalysis && (
              <span className="text-xs text-blue-600 font-medium">🤖 AI Analyzed</span>
            )}
          </div>
          <span className="text-xs text-gray-500">
            {formatDate(detection.createdAt)}
          </span>
        </div>
        <p className="text-base font-medium text-gray-800 line-clamp-2">
          {detection.description}
        </p>
        <div className="flex flex-wrap gap-2 text-xs">
          {confidence > 0 && (
            <span className={`rounded-full px-2 py-1 font-medium ${
              isFake 
                ? 'bg-red-50 text-red-700' 
                : 'bg-green-50 text-green-700'
            }`}>
              {confidence}% Confidence
            </span>
          )}
          <span className="rounded-full bg-gray-100 px-2 py-1 text-gray-700">
            {detection.region}
          </span>
          {detection.location && (
            <span className="rounded-full bg-gray-100 px-2 py-1 text-gray-700">
              {detection.location}
            </span>
          )}
        </div>
      </div>
      {primaryPhoto ? (
        <div className="relative mt-4 h-36 overflow-hidden rounded-lg border border-gray-200">
          <Image
            src={primaryPhoto}
            alt={detection.description}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover"
          />
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center text-xs text-gray-500">
          No media uploaded
        </div>
      )}
      <div className="mt-4 flex items-center justify-between text-xs">
        <div>
          <p className="font-semibold text-gray-800">
            {detection.owner
              ? `${detection.owner.firstName} ${detection.owner.lastName}`
              : 'Unknown user'}
          </p>
          <p className="text-gray-500">{detection.owner?.profilePicUrl ? 'Verified' : 'Community'}</p>
        </div>
        <Link
          href={`/detections/${detection.id}`}
          className="text-green-600 hover:text-green-700 hover:underline font-medium"
        >
          View →
        </Link>
      </div>
    </article>
  );
};
