'use client';
{/* created with AI assistance */}
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-grow flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 rotate-12">
              <Image
                src="/Colored_Bug.png"
                alt="Bug Bounty Logo"
                fill
                className="object-contain"
              />
            </div>
            <div className="absolute inset-0 -rotate-12 opacity-50">
              <Image
                src="/Colored_Bug.png"
                alt="Bug Bounty Logo"
                fill
                className="object-contain"
              />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Oops! We found a bug</h1>
          
          <p className="text-gray-600 mb-8">
            Something went wrong while loading this page.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button 
              onClick={reset}
              className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
              Try Again
            </button>
            
            <Link 
              href="/"
              className="px-6 py-3 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition"
            >
              Go Home
            </Link>
          </div>
          
          <div className="mt-8 text-sm text-gray-500 max-w-xs mx-auto">
            <p>Error: {error.message || "Unknown error"}</p>
            {error.digest && <p className="mt-2">Reference: {error.digest}</p>}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
} 