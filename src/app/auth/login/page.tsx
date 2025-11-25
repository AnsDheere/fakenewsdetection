import { redirect } from 'next/navigation';
import Link from 'next/link';
import { LoginForm } from './login-form';
import { fetchCurrentUser } from '@/lib/auth';

const LoginPage = async () => {
  // If already authenticated, redirect to detections
  const user = await fetchCurrentUser();
  if (user) {
    redirect('/detections');
  }

  return (
  <div className="max-w-md mx-auto px-6 py-12 space-y-8">
    <header className="text-center">
      <h1 className="text-3xl font-semibold text-gray-800 mb-2">
        Sign In
      </h1>
      <p className="text-gray-600">
        Sign in to your account to continue detecting fake news.
      </p>
    </header>
    <LoginForm />
    <p className="text-center text-sm text-gray-600">
      Need an account?{' '}
      <Link href="/auth/register" className="text-green-600 hover:text-green-700 underline font-medium">
        Register here
      </Link>
    </p>
  </div>
  );
};

export default LoginPage;
