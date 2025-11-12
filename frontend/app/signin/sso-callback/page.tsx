'use client';
{/*created with assistance from AI autocomplete*/}
import { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth, useClerk } from '@clerk/clerk-react';

export default function SSOCallback() {
  const { isLoaded, isSignedIn } = useAuth();
  const { handleRedirectCallback } = useClerk();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!isLoaded) return;

    // Get the redirect URL from query parameters
    const redirectUrl = searchParams.get('redirect_url') || '/';
    
    // Handle the callback from Clerk
    const handleCallback = async () => {
      try {
        // This completes the authentication flow
        await handleRedirectCallback({
          redirectUrl: redirectUrl
        });
        
        // After authentication is complete, redirect to the specified URL
        if (isSignedIn) {
          router.push(redirectUrl);
        }
      } catch (error) {
        console.error('Error handling SSO callback:', error);
        // Redirect to home page if there's an error
        router.push('/');
      }
    };

    handleCallback();
  }, [isLoaded, isSignedIn, handleRedirectCallback, router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-semibold mb-4">Completing your sign in...</h1>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
      </div>
    </div>
  );
} 