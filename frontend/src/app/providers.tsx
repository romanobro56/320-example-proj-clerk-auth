'use client';

import { ClerkProvider } from '@clerk/clerk-react';
import { ReactNode } from 'react';

// Get the Clerk publishable key from environment variables
const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '';

if (!publishableKey) {
  console.error('Missing Clerk publishable key');
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ClerkProvider publishableKey={publishableKey}>
      {children}
    </ClerkProvider>
  );
} 