'use client';
{/* created with AI assistance */}
import { useState, useEffect } from 'react';
import GuestHome from './pages/guest_home_page';
import UserHomePage from './pages/user_home_page';
import { useAuth } from '@clerk/clerk-react';

// Define the package name to avoid the ReferenceError
const packageName = "Bug Bounty";

export default function Home() {
  const { isLoaded, isSignedIn } = useAuth();
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Wait for Clerk to load auth state
    if (isLoaded) {
      setLoading(false);
    }
  }, [isLoaded]);

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return isSignedIn ? <UserHomePage /> : <GuestHome />;
} 