"use client";

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export const DetectionFilters = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [condition, setCondition] = useState(
    searchParams.get('condition') ?? '',
  );
  const [region, setRegion] = useState(searchParams.get('region') ?? '');
  const [location, setLocation] = useState(searchParams.get('location') ?? '');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams();

    if (condition) params.set('condition', condition);
    if (region) params.set('region', region);
    if (location) params.set('location', location);

    router.push(`/detections?${params.toString()}`);
  };

  const reset = () => {
    setCondition('');
    setRegion('');
    setLocation('');
    router.push('/detections');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-lg border border-gray-200 bg-gray-50 p-5 text-sm md:grid-cols-4"
    >
      <label className="flex flex-col gap-1 text-xs font-medium text-gray-700">
        Condition
        <select
          value={condition}
          onChange={(event) => setCondition(event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="">Any</option>
          <option value="FALID">FALID (Real)</option>
          <option value="FECK">FECK (Fake)</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-gray-700">
        Region
        <input
          value={region}
          onChange={(event) => setRegion(event.target.value)}
          placeholder="e.g. Lagos"
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-gray-700">
        Location
        <input
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder="Neighborhood"
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </label>
      <div className="flex flex-col gap-2 pt-6 md:pt-0">
        <button
          type="submit"
          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          Apply filters
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
        >
          Reset
        </button>
      </div>
    </form>
  );
};
