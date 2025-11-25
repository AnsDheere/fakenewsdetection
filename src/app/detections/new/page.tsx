import { redirect } from 'next/navigation';
import Link from 'next/link';
import { CreateDetectionForm } from './create-form';
import { fetchCurrentUser } from '@/lib/auth';

const NewDetectionPage = async () => {
  // Check authentication - redirect to home if not authenticated
  const user = await fetchCurrentUser();
  if (!user) {
    redirect('/');
  }

  return (
  <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
    <Link
      href="/detections"
      className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800 underline"
    >
      ← Back to feed
    </Link>
    <header>
      <h1 className="text-3xl font-semibold text-gray-800 mb-2">
        Create New Detection
      </h1>
      <p className="text-gray-600">
        Submit a news article or content for AI analysis and verification.
      </p>
    </header>
    <CreateDetectionForm />
  </div>
  );
};

export default NewDetectionPage;
