'use client';
{/* created with AI assistance */}
import { SignIn } from '@clerk/clerk-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-grow flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <SignIn 
            path="/signin"
            routing="path"
            signUpUrl="/signup"
            redirectUrl="/"
            appearance={{
              elements: {
                rootBox: "mx-auto w-full",
                card: "shadow-lg rounded-lg",
                headerTitle: "text-2xl font-bold text-center text-gray-900",
                headerSubtitle: "text-center text-gray-600",
                formButtonPrimary: "bg-blue-600 hover:bg-blue-700 text-white",
              }
            }}
          />
        </div>
      </main>
      
      <Footer />
    </div>
  );
}