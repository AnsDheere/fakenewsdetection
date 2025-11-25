"use client";

import { useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [articleText, setArticleText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{ type: string; accuracy: number } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDetect = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);
    setResult(null);

    // Simulate analysis
    setTimeout(() => {
      setResult({
        type: 'Fake News',
        accuracy: 92,
      });
      setIsAnalyzing(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-green-600 text-white py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Detect Fake News with AI
          </h1>
          <p className="text-lg md:text-xl">
            Verify the authenticity of news articles using our advanced AI algorithm.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">
          Detect Fake News
        </h2>
        <p className="text-gray-600 mb-6">
          Enter a news article URL or text below to check if it's real or fake.
        </p>

        <form onSubmit={handleDetect} className="space-y-6">
          <div>
            <textarea
              value={articleText}
              onChange={(e) => setArticleText(e.target.value)}
              placeholder="Paste your news article here..."
              className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
              required
            />
          </div>

          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700">
              Or upload a file:
            </label>
            <input
              type="file"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
            />
            <p className="mt-1 text-sm text-gray-500">
              {file ? file.name : 'No file chosen'}
            </p>
          </div>

          <button
            type="submit"
            disabled={isAnalyzing}
            className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAnalyzing ? 'Analyzing...' : 'Detect'}
          </button>
        </form>

        {isAnalyzing && (
          <div className="mt-6 text-center text-gray-600">
            <p>Analyzing...</p>
          </div>
        )}

        {result && (
          <div className="mt-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
            <p className="font-semibold text-gray-800 mb-2">Result:</p>
            <p className="text-xl font-bold text-red-600 mb-2">{result.type}</p>
            <p className="text-gray-700">
              Accuracy: <span className="font-semibold">{result.accuracy}%</span>
            </p>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/detections"
            className="text-green-600 hover:text-green-700 underline"
          >
            View All Detections →
          </Link>
        </div>
      </section>
    </div>
  );
}
