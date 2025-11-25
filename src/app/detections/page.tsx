import { redirect } from 'next/navigation';
import Link from 'next/link';
import { DetectionCard } from './detection-card';
import { DetectionFilters } from './detection-filters';
import { getBaseUrl } from '@/lib/config';
import { DetectionListResponse } from '@/types/detection';
import { fetchCurrentUser } from '@/lib/auth';

type SearchParams = {
  condition?: string;
  region?: string;
  location?: string;
  page?: string;
};

const buildQuery = (params: SearchParams) => {
  const query = new URLSearchParams();
  if (params.condition) query.set('condition', params.condition);
  if (params.region) query.set('region', params.region);
  if (params.location) query.set('location', params.location);
  if (params.page) query.set('page', params.page);
  query.set('limit', '12');
  return query.toString();
};

const fetchDetections = async (params: SearchParams) => {
  const query = buildQuery(params);
  const response = await fetch(`${getBaseUrl()}/api/detections?${query}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Unable to load detections');
  }

  return (await response.json()) as DetectionListResponse;
};

const Pagination = ({
  page,
  pages,
  params,
}: {
  page: number;
  pages: number;
  params: SearchParams;
}) => {
  if (pages <= 1) return null;

  const prevQuery =
    page > 1 ? buildQuery({ ...params, page: String(page - 1) }) : '';
  const nextQuery =
    page < pages ? buildQuery({ ...params, page: String(page + 1) }) : '';

  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm">
      <span className="text-gray-700">
        Page {page} / {pages}
      </span>
      <div className="flex gap-2">
        <Link
          href={prevQuery ? `/detections?${prevQuery}` : '#'}
          aria-disabled={page === 1}
          className={`rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100 ${
            page === 1
              ? 'pointer-events-none opacity-50'
              : ''
          }`}
        >
          Previous
        </Link>
        <Link
          href={nextQuery ? `/detections?${nextQuery}` : '#'}
          aria-disabled={page === pages}
          className={`rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100 ${
            page === pages
              ? 'pointer-events-none opacity-50'
              : ''
          }`}
        >
          Next
        </Link>
      </div>
    </div>
  );
};

const DetectionsPage = async ({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) => {
  // Check authentication - redirect to home if not authenticated
  const user = await fetchCurrentUser();
  if (!user) {
    redirect('/');
  }

  const resolvedParams = await searchParams;
  const data = await fetchDetections(resolvedParams);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8">
      <header>
        <h1 className="text-3xl font-semibold text-gray-800 mb-2">
          All News Detections
        </h1>
        <p className="text-gray-600">
          Browse and filter all news detections submitted by the community.
        </p>
      </header>

      <DetectionFilters />

      {data.detections.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-16 text-center text-gray-500">
          Nothing matches those filters yet. Try a different region or remove
          the condition filter.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.detections.map((detection) => (
            <DetectionCard key={detection.id} detection={detection} />
          ))}
        </div>
      )}

      <Pagination
        page={data.pagination.page}
        pages={data.pagination.pages}
        params={resolvedParams}
      />
    </div>
  );
};

export default DetectionsPage;
