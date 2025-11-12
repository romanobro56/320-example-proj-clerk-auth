'use client';
{/* Created with help from AI */}

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

export default function CreateProject() {
  const router = useRouter();
  const { user, isLoggedIn } = useAuth();
  
  const [formData, setFormData] = useState({
    title: '',
    projectLink: '',
    description: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [shouldRedirect, setShouldRedirect] = useState(false);

  // Handle redirect in useEffect to avoid "location is not defined" error
  useEffect(() => {
    // Only redirect if user is not logged in and we're in the browser
    if (!isLoggedIn && typeof window !== 'undefined') {
      router.push('/signin');
    }
  }, [isLoggedIn, router]);

  // Add debug console log for user - only in browser
  useEffect(() => {
    if (typeof window !== 'undefined') {
      console.log("Current authenticated user:", user);
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const uploadProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      // Basic validation
      if (!formData.title.trim()) {
        throw new Error('Title is required');
      }
      
      if (!formData.projectLink.trim()) {
        throw new Error('Project link is required');
      }
      
      if (!formData.description.trim()) {
        throw new Error('Description is required');
      }
      
      // Check if user is authenticated
      if (!user || !user.id) {
        throw new Error('You must be logged in to create a project');
      }
      
      console.log('Submitting project with user ID:', user.id);
      
      const projectData = {
        name: formData.title,
        projectLink: formData.projectLink,
        projectDescription: formData.description,
        authorId: user.id
      };
      
      console.log('Project data being sent:', projectData);
      
      // Submit to API
      const response = await fetch('http://localhost:3002/api/projectpost/new', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(projectData),
      });
      
      if (!response.ok) {
        const errorData = await response.text();
        console.error('Project creation failed:', errorData);
        throw new Error(`Failed to create project: ${errorData}`);
      }
      
      console.log('Project creation successful:', response.ok);
      
      // Set success state
      setSuccess(true);
      
      // Set redirect flag instead of directly redirecting
      setTimeout(() => {
        setShouldRedirect(true);
      }, 2000);
      
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle redirect in useEffect
  useEffect(() => {
    if (shouldRedirect && typeof window !== 'undefined') {
      router.push('/browse');
    }
  }, [shouldRedirect, router]);

  // Render a loading state if checking authentication
  if (typeof window === 'undefined' || (isLoggedIn === false && shouldRedirect === false)) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-grow py-8 text-black">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h1 className="text-2xl font-bold mb-6">Loading...</h1>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const Render_Project_Form = () => {
    return (
    <form onSubmit={uploadProject} className="space-y-6">
                {error && (
                  <div className="bg-red-50 p-4 rounded-md">
                    <p className="text-red-700">{error}</p>
                  </div>
                )}
                
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Project Title*
                  </label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    value={formData.title}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter project title"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="projectLink" className="block text-sm font-medium text-gray-700 mb-1">
                    Project Link (GitHub, GitLab, etc.)*
                  </label>
                  <input
                    id="projectLink"
                    name="projectLink"
                    type="url"
                    value={formData.projectLink}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="https://github.com/username/repo"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    Project Description*
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={5}
                    value={formData.description}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe your project, including what kind of bugs or feedback you're looking for"
                    required
                  />
                </div>
                
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => typeof window !== 'undefined' && router.back()}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 mr-3"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                    disabled={loading}
                  >
                    {loading ? 'Creating...' : 'Create Project'}
                  </button>
                </div>
              </form>
    )
  }
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-grow py-8 text-black">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h1 className="text-2xl font-bold mb-6">Create New Project</h1>
            
            {success ? (
              <div className="bg-green-50 p-4 rounded-md mb-6">
                <p className="text-green-700">Project created successfully! Redirecting...</p>
              </div>
            ) : ( Render_Project_Form() )
            }
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
} 