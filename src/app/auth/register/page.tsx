import { redirect } from 'next/navigation';
import Link from 'next/link';
import { RegisterForm } from './register-form';
import { fetchCurrentUser } from '@/lib/auth';

const RegisterPage = async () => {
  // If already authenticated, redirect to detections
  const user = await fetchCurrentUser();
  if (user) {
    redirect('/detections');
  }

  return (
  <div className="max-w-md mx-auto px-6 py-12 space-y-8">
    <header className="text-center">
      <h1 className="text-3xl font-semibold text-gray-800 mb-2">
        Create Account
      </h1>
      <p className="text-gray-600">
        Join the platform to start detecting and verifying news articles.
      </p>
    </header>
    <RegisterForm />
    <p className="text-center text-sm text-gray-600">
      Already have an account?{' '}
      <Link href="/auth/login" className="text-green-600 hover:text-green-700 underline font-medium">
        Login here
      </Link>
    </p>
  </div>
  );
};

export default RegisterPage;
