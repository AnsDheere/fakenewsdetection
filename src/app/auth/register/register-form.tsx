"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const INITIAL_STATE = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  password: '',
  gender: 'MALE',
  bio: '',
  profilePicUrl: '',
};

export const RegisterForm = () => {
  const router = useRouter();
  const [form, setForm] = useState(INITIAL_STATE);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>(
    'idle',
  );
  const [message, setMessage] = useState<string | null>(null);

  const update = (field: keyof typeof INITIAL_STATE, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('loading');
    setMessage(null);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message ?? 'Registration failed');
      }

      setStatus('success');
      setMessage('Account created! Redirecting...');
      // Redirect to detections page after successful registration
      setTimeout(() => {
        router.push('/detections');
        router.refresh();
      }, 1000);
    } catch (error) {
      setStatus('error');
      setMessage(
        error instanceof Error ? error.message : 'Registration failed',
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
          First name
          <input
            required
            value={form.firstName}
            onChange={(event) => update('firstName', event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
          Last name
          <input
            required
            value={form.lastName}
            onChange={(event) => update('lastName', event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </label>
      </div>

      <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
        Email
        <input
          required
          type="email"
          value={form.email}
          onChange={(event) => update('email', event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
        Phone number
        <input
          required
          value={form.phoneNumber}
          onChange={(event) => update('phoneNumber', event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
        Password
        <input
          required
          type="password"
          value={form.password}
          onChange={(event) => update('password', event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
        Gender
        <select
          value={form.gender}
          onChange={(event) => update('gender', event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="MALE">MALE</option>
          <option value="FEMALE">FEMALE</option>
        </select>
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
        Bio
        <textarea
          value={form.bio}
          onChange={(event) => update('bio', event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Optional analyst summary"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
        Profile picture URL
        <input
          value={form.profilePicUrl}
          onChange={(event) => update('profilePicUrl', event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="https://"
        />
      </label>

      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === 'loading' ? 'Creating account...' : 'Create account'}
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
