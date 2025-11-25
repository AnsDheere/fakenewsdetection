"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export const LoginForm = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>(
    'idle',
  );
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('loading');
    setMessage(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message ?? 'Login failed');
      }

      setStatus('success');
      setMessage('Logged in successfully! Redirecting...');
      // Redirect to detections page after successful login
      setTimeout(() => {
        router.push('/detections');
        router.refresh();
      }, 1000);
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Login failed');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
    >
      <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
        Email
        <input
          required
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="analyst@newsdetection.io"
        />
      </label>
      <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
        Password
        <input
          required
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="••••••••"
        />
      </label>
      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === 'loading' ? 'Signing in...' : 'Sign In'}
      </button>
      {message && (
        <p
          className={`rounded-lg border px-4 py-3 text-sm ${
            status === 'success'
              ? 'border-green-200 bg-green-50 text-green-700'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
};
