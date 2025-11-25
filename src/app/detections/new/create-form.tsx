"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const INITIAL_STATE = {
  description: '',
  condition: 'FALID',
  region: '',
  location: '',
};

type FormState = typeof INITIAL_STATE;

type FileWithDescription = {
  base64: string;
  description: string;
  fileName: string;
};

export const CreateDetectionForm = () => {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [files, setFiles] = useState<FileWithDescription[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(
    'idle',
  );
  const [message, setMessage] = useState<string | null>(null);

  const update = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []).slice(0, 5);
    const newFiles = await Promise.all(
      selectedFiles.map(
        (file) =>
          new Promise<FileWithDescription>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              resolve({
                base64: reader.result as string,
                description: '',
                fileName: file.name,
              });
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
          }),
      ),
    );
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const updateFileDescription = (index: number, description: string) => {
    setFiles((prev) =>
      prev.map((file, i) => (i === index ? { ...file, description } : file)),
    );
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('loading');
    setMessage(null);

    try {
      const photos = files.map((f) => f.base64);
      const fileDescriptions = files.map((f) => f.description);

      const response = await fetch('/api/detections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          ...form,
          photos,
          fileDescriptions,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message ?? 'Failed to create detection');
      }

      setStatus('success');
      setMessage('Detection created successfully! Analyzing with AI...');
      setTimeout(() => {
        router.push('/detections');
        router.refresh();
      }, 2000);
    } catch (error) {
      console.error(error);
      setStatus('error');
      setMessage(
        error instanceof Error ? error.message : 'Something went wrong',
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
    >
      <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
        Description
        <textarea
          required
          value={form.description}
          onChange={(event) => update('description', event.target.value)}
          className="min-h-[120px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
          placeholder="Describe the article, tweet or broadcast you want to verify"
        />
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
          Region
          <input
            required
            value={form.region}
            onChange={(event) => update('region', event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="City or geo zone"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
          Location
          <input
            value={form.location}
            onChange={(event) => update('location', event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Neighborhood or coordinates"
          />
        </label>
      </div>

      <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
        Condition
        <select
          value={form.condition}
          onChange={(event) => update('condition', event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="FALID">FALID (Potentially real)</option>
          <option value="FECK">FECK (Potentially fake)</option>
        </select>
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
        Upload evidence (optional)
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFiles}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
        />
        <p className="text-xs text-gray-500">
          Up to five images. Add a description for each file to help with analysis.
        </p>
      </label>

      {files.length > 0 && (
        <div className="space-y-4 border-t border-gray-200 pt-4">
          <h3 className="text-sm font-semibold text-gray-700">
            Uploaded Files ({files.length})
          </h3>
          {files.map((file, index) => (
            <div
              key={index}
              className="rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  {file.fileName}
                </span>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="text-xs text-red-600 hover:text-red-700 underline"
                >
                  Remove
                </button>
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <img
                    src={file.base64}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-32 object-cover rounded border border-gray-300"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Description for this file:
                  </label>
                  <textarea
                    value={file.description}
                    onChange={(e) =>
                      updateFileDescription(index, e.target.value)
                    }
                    placeholder="Describe what this image shows or why it's relevant..."
                    className="w-full h-32 text-xs rounded-lg border border-gray-300 bg-white px-2 py-1 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === 'loading' ? 'Creating...' : 'Submit detection'}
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
