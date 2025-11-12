'use client';
{ /* Created with help from AI */ }
import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { User, AuthState } from '@/types';
import { Timestamp } from '@/types/timestamp';
import { useUser, useAuth as useClerkAuth } from '@clerk/clerk-react';

// Auth context type definition
type AuthContextType = AuthState & {
  login: (email: string, password: string) => void;
  logout: () => void;
  syncWithClerkUser: () => Promise<void>;
};

// Create the auth context with default values
const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoggedIn: false,
  login: () => {},
  logout: () => {},
  syncWithClerkUser: async () => {},
});

// Custom hook to use the auth context
export const useAuth = () => useContext(AuthContext);

// Auth provider component
export function AuthProvider({ children }: { children: ReactNode }) {
  const { user: clerkUser, isLoaded: isClerkLoaded } = useUser();
  const { getToken } = useClerkAuth();
  const [lastSyncTime, setLastSyncTime] = useState<number>(0);
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoggedIn: false,
  });

  // Function to sync Clerk user with our AuthContext
  const syncWithClerkUser = useCallback(async () => {
    // Use a ref to track the last sync time
    const now = Date.now();
    
    // Only allow syncing once every 5 seconds (5000ms)
    if (now - lastSyncTime < 5000) {
      console.log('Sync attempt throttled - last sync was less than 5 seconds ago');
      return;
    }
    
    // Update the last sync time
    setLastSyncTime(now);
    
    if (isClerkLoaded && clerkUser) {
      console.log('Sign-in attempt detected - User object:', clerkUser);
      try {
        // Get the authentication token from Clerk
        const token = await getToken();
        console.log('Authentication successful - Token received');
        
        // Check if user exists in our database
        try {
          const response = await fetch(`http://localhost:3002/api/user/get/${clerkUser.id}`);
          const userData = await response.json();
          
          let user: User;
          
          if (userData) {
            // User exists in the database
            console.log('User found in database:', userData);
            user = {
              id: userData.clerkId,
              name: userData.username,
              email: userData.email,
              role: userData.role ? (userData.role.toLowerCase() === 'developer' ? 'developer' : 'admin') : 'developer',
              createdAt: userData.createdAt,
            };
          } else {
            // User doesn't exist in our database, create them
            console.log(`User with ID ${clerkUser.id} not found in database, creating new user`);
            
            user = {
              id: clerkUser.id,
              name: clerkUser.username || 'Unknown User',
              email: clerkUser.primaryEmailAddress?.emailAddress || '',
              role: 'developer',
              createdAt: new Date().toISOString() as Timestamp,
            };
            
            const createUserResponse = await fetch('http://localhost:3002/api/user/new', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                id: user.id,
                name: user.name,
                email: user.email,
                role: 'DEVELOPER'
              })
            });
            
            if (!createUserResponse.ok) {
              throw new Error('Failed to create user in database');
            }
            
            const newUserData = await createUserResponse.json();
            console.log('User created in database:', newUserData);
          }
          
          setAuthState({
            user,
            isLoggedIn: true,
            token: token || 'clerk-authenticated',
          });
        } catch (error) {
          console.error("Error checking/creating user in database:", error);
          
          // Fallback: still update the user info even if database operations fail
          const user: User = {
            id: clerkUser.id,
            name: clerkUser.fullName || clerkUser.username || 'Unknown User',
            email: clerkUser.primaryEmailAddress?.emailAddress || '',
            role: 'developer',
            createdAt: new Date().toISOString() as Timestamp,
          };
        
        setAuthState({
          user,
          isLoggedIn: true,
          token: token || 'clerk-authenticated',
        });
        }
      } catch (error) {
        console.error("Error getting Clerk token:", error);
        
        // Still update the user info even if token fetch fails
        const user: User = {
          id: clerkUser.id,
          name: clerkUser.fullName || clerkUser.username || 'Unknown User',
          email: clerkUser.primaryEmailAddress?.emailAddress || '',
          role: 'developer',
          createdAt: new Date().toISOString() as Timestamp,
        };
        
        setAuthState({
          user,
          isLoggedIn: true,
          token: 'clerk-authenticated',
        });
      }
    } else if (isClerkLoaded && !clerkUser) {
      // User is not authenticated with Clerk
      setAuthState({
        user: null,
        isLoggedIn: false,
        token: undefined,
      });
    }
  }, [isClerkLoaded, clerkUser, getToken, lastSyncTime]);

  // Automatically sync with Clerk user when it loads (only once)
  useEffect(() => {
    if (isClerkLoaded) {
      // Call the async function
      syncWithClerkUser().catch(error => {
        console.error("Error syncing with Clerk user:", error);
      });
    }
  }, [isClerkLoaded, syncWithClerkUser]);

  // Simple login function (in a real app, this would authenticate with a backend)
  const login = (email: string, password: string) => {
    console.log('Manual login attempt with email:', email);
    // If Clerk is being used, we wouldn't typically call this directly
    // This is kept for backward compatibility
    const mockUser: User = {
      id: '1',
      name: email.split('@')[0], // Extract name from email for demo purposes
      email,
      role: 'developer',
      createdAt: new Date().toISOString() as Timestamp,
    };
    
    console.log('Manual login successful - User data:', mockUser);
    
    setAuthState({
      user: mockUser,
      isLoggedIn: true,
      token: 'mock-jwt-token',
    });
  };

  // Logout function
  const logout = () => {
    // Reset our AuthContext state
    setAuthState({
      user: null,
      isLoggedIn: false,
      token: undefined,
    });
    
    // If you're using Clerk in your application, you should sign out through their API
    // This would typically be done in the component that handles the sign-out action
    // We don't directly import clerk.signOut() here to avoid circular dependencies
  };

  // Value object to be provided by the context
  const value = {
    ...authState,
    login,
    logout,
    syncWithClerkUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
} 