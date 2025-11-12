'use client';
{/* created with AI assistance */}
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-grow flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <Image
              src="/Colored_Bug.png"
              alt="Bug Bounty Logo"
              fill
              className="object-contain opacity-50"
            />
          </div>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Page Not Found</h2>
          
          <p className="text-gray-600 mb-8">
            The page you're looking for doesn't exist or has been moved.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              href="/"
              className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
              Go Home
            </Link>
            
            <Link 
              href="/browse"
              className="px-6 py-3 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition"
            >
              Browse Projects
            </Link>
          </div>
          
          <div className="mt-8 text-sm text-gray-500">
            Need help? <Link href="/" className="text-blue-600 hover:underline">Contact support</Link>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
} 