import { redirect } from 'next/navigation';
import { fetchCurrentUser } from '@/lib/auth';
import Link from 'next/link';
import { LoginForm } from './auth/login/login-form';
import { RegisterForm } from './auth/register/register-form';

export default async function Home() {
  const user = await fetchCurrentUser();

  // If user is authenticated, redirect to detections page
  if (user) {
    redirect('/detections');
  }

  // Show login/register page for unauthenticated users
  return (
    <div className="min-h-screen bg-gradient">
      {/* Hero Section */}
      <section className="bg-green-600 text-white py-12 px-6">
        <div style={{ maxWidth: '56rem', margin: '0 auto', textAlign: 'center' }}>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            AI-Based Fake News Detector
          </h1>
          <p className="text-lg md:text-xl">
            Verify the authenticity of news articles using our advanced AI algorithm.
          </p>
        </div>
      </section>

      {/* Auth Section */}
      <section className="container py-12">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            Get Started
          </h2>
          <p className="text-gray-600">
            Sign in or create an account to start detecting fake news
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8" style={{ maxWidth: '56rem', margin: '0 auto' }}>
          {/* Login Card */}
          <div className="card">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              Sign In
            </h3>
            <LoginForm />
          </div>

          {/* Register Card */}
          <div className="card">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              Create Account
            </h3>
            <RegisterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
