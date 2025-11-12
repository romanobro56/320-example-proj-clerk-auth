'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

/* File created in conjunction with AI autocomplete */
export default function GuestHome() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      {/* Main Content */}
      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="text-center">
                <div className="max-w-3xl mx-auto mt-6 p-6 bg-white rounded-lg shadow-md">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                        Welcome to Bug Bounty!
                    </h2>
                    <p className="text-gray-600">
                        Our platform allows for the bridging between developer and bug finders, in an open-source,
                        free-to-use platform. 
                    </p>
                </div>
                
                <div className="max-w-3xl mx-auto mt-6 p-6 bg-white rounded-lg shadow-md">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                        How does it work?
                    </h2>
                    <p className="text-gray-600">
                        Begin by signing up and creating a profile! Customize your profile to your liking, and then start exploring posts!<br/><br/>
                        <b>What if I want to just explore?</b><br/>
                        If you don't want to create an account, you can explore posts as a guest! Simply clicking the "Explore" button will take you to a page where you can see all posts.
                    </p>
                </div>

                <div className="max-w-3xl mx-auto mt-6 p-6 bg-white rounded-lg shadow-md">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                        How do I register?
                    </h2>
                    <p className="text-gray-600">
                        Registration is simple! Just click the "Register" button in the top-right corner of the page. Fill out the required information, and you'll be ready to start your bug hunting journey in no time!
                    </p>
                </div>

                <div className="max-w-3xl mx-auto mt-6 p-6 bg-white rounded-lg shadow-md">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                        What exactly is our site?
                    </h2>
                    <p className="text-gray-600">
                        We provide a medium for developers to post either links to source code (GitHub) or fully polished products for alpha testing, and connect them with avid bug finders. Our platform bridges the gap between those who create software and those who have a keen eye for finding issues, creating a collaborative environment that benefits everyone involved.
                    </p>
                </div>

                <div className="max-w-3xl mx-auto mt-6 p-6 bg-white rounded-lg shadow-md">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                        Benefits of joining
                    </h2>
                    <p className="text-gray-600">
                        <b>For Developers:</b> Get your code tested by a diverse community of testers, receive detailed bug reports, and improve your software quality before release. <br/><br/>
                        <b>For Bug Finders:</b> Showcase your skills, build a portfolio of discovered vulnerabilities, and help make software more secure for everyone.
                    </p>
                </div>

                <div className="max-w-3xl mx-auto mt-10 mb-6">
                    <Link 
                        href="/browse" 
                        className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition-colors"
                    >
                        Start Browsing Projects
                    </Link>
                </div>
            </div>
        </div>
      </main>

      <Footer />
    </div>
  );
} 