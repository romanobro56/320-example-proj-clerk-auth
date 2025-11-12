'use client';
{ /* Created with help from AI */ }
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth as useCustomAuth } from '@/context/AuthContext';
import { useUser, useAuth as useClerkAuth, useClerk } from '@clerk/clerk-react';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

export default function Header() {
  const { user, isLoggedIn, logout } = useCustomAuth();
  const { user: clerkUser } = useUser();
  const { isSignedIn } = useClerkAuth();
  const { signOut } = useClerk();
  const [showDropdown, setShowDropdown] = useState(false);

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  // Determine if the user is authenticated by checking both auth systems
  const isAuthenticated = isLoggedIn || isSignedIn;
  
  // Get the user's display name (prioritize Clerk user if available)
  const displayName = (clerkUser?.fullName || clerkUser?.username || user?.name || 'User');

  const handleLogout = async () => {
    // First logout from our custom auth context
    logout();
    
    // Then sign out from Clerk if we're using it
    if (isSignedIn) {
      try {
        await signOut();
      } catch (error) {
        console.error("Error signing out from Clerk:", error);
      }
    }
    
    setShowDropdown(false);
  };

  return (
    <header className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <Link href="/" className="flex items-center space-x-3">
            <div className="relative w-10 h-10">
              <Image 
                src="/Colored_Bug.png" 
                alt="Bug Bounty Logo" 
                width={40}
                height={40}
                priority
              />
            </div>
            <span className="text-2xl font-bold text-blue-700">Bug Bounty</span>
          </Link>
          <div className="space-x-4">
            {!isAuthenticated ? (
              // Not logged in: show sign in and register buttons
              <>
                <Link
                  href="/browse"
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:underline"
                >
                  Browse
                </Link> 
                <Link 
                  href="/signin" 
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:underline"
                >
                  Sign In
                </Link>
                <Link 
                  href="/signup" 
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition duration-150"
                >
                  Register
                </Link>
              </>
            ) : (
              // Logged in: show user dropdown
              <div className="flex items-center space-x-4">
                <Link
                  href="/browse"
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:underline"
                >
                  Browse
                </Link>
                <Link
                  href="/project/create"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition duration-150 flex items-center"
                >
                  <span className="mr-1">Create Project</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </Link>
                <div className="relative">
                  <button 
                    onClick={toggleDropdown}
                    className="flex items-center space-x-2 text-sm font-medium text-gray-700 hover:text-gray-900 bg-gray-100 px-3 py-2 rounded-full transition duration-150"
                  >
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                    <span>Welcome, {displayName}</span>
                    
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      className={`h-4 w-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`} 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {showDropdown && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-200">
                      <Link 
                        href="/profile" 
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Profile
                      </Link>
                      <Link 
                        href="/ranks" 
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                        </svg>
                        Ranking System
                      </Link>
                      <button 
                        onClick={handleLogout} 
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}