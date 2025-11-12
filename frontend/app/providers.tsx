'use client';
{/*created with assistance from AI autocomplete*/}
import { ClerkProvider } from '@clerk/clerk-react';
import { ReactNode } from 'react';
import { AuthProvider } from '@/context/AuthContext';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

// Get the Clerk publishable key from environment variables
const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '';

if (!publishableKey) {
  console.error('Missing Clerk publishable key');
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ClerkProvider publishableKey={publishableKey}>
      <AuthProvider>
        {children}
      </AuthProvider>
    </ClerkProvider>
  );
} 