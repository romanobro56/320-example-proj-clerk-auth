'use client';
import { useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PostStream from '@/components/PostStream';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

export default function Browse() {

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-grow">
        <div className="w-4/5 mx-auto p-4 sm:p-3 mb-8">
          <div className="bg-white rounded-lg shadow-md p-2">
            <h2 className="text-2xl font-bold text-center text-gray-900">
                Guest Browse
            </h2>
          </div>
        </div>
        <PostStream/>

      </main>
      
      <Footer />
    </div>
  );
}