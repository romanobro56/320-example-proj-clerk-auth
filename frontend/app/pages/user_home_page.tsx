'use client';
{/*created with assistance from AI autocomplete*/}
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Project, Bug_Ticket } from '@/types/posts';
import { Timestamp } from '@/types/timestamp';
import { useUser, useAuth as useClerkAuth } from '@clerk/clerk-react';
import ProtectedPage from '@/components/ProtectedPage';
import { useAuth } from '@/context/AuthContext';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

const UserHomePage: React.FC = () => {
  const router = useRouter();
  const { user: clerkUser, isLoaded } = useUser();
  const { getToken } = useClerkAuth();
  const { syncWithClerkUser } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [bugTickets, setBugTickets] = useState<Bug_Ticket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isLoaded) {
      console.log('User sign-in detected on homepage - User information:', clerkUser);
      // Sync Clerk user with our AuthContext
      syncWithClerkUser();
    }
    // Only fetch data once Clerk user is loaded
    if (!isLoaded || !clerkUser) return;
    
    const fetchUserData = async () => {
      try {
        setLoading(true);
        
        // Use the new API routes to fetch user-specific data
        if (clerkUser.id) {
          // Fetch user's projects
          const projectsResponse = await fetch(`http://localhost:3002/api/projectpost/user/${clerkUser.id}`);
          if (projectsResponse.ok) {
            const projectsData = await projectsResponse.json();
            
            // Transform the projects data to match our frontend model
            const transformedProjects = projectsData.map((project: any) => ({
              id: project.id,
              title: project.name,
              creator: {
                id: project.authorId,
                name: project.author?.username || "Unknown User",
                email: project.author?.email || "user@example.com"
              },
              projectLink: project.projectLink,
              description: project.projectDescription,
              createdAt: project.createdAt,
              updatedAt: project.updatedAt,
              discussion_responses: [],
              bug_responses: project.bugTickets || []
            }));
            
            setProjects(transformedProjects);
          }
          
          // Fetch user's bug tickets
          const bugTicketsResponse = await fetch(`http://localhost:3002/api/bugtickets/user/${clerkUser.id}`);
          if (bugTicketsResponse.ok) {
            const bugTicketsData = await bugTicketsResponse.json();
            
            // Transform the bug tickets data to match our frontend model
            const transformedBugTickets = bugTicketsData.map((ticket: any) => ({
              id: ticket.id,
              title: ticket.title,
              body: ticket.body,
              severity: ticket.severity.toLowerCase(),
              status: ticket.status.toLowerCase(),
              bug_link: ticket.bug_link,
              creator: {
                id: ticket.authorId,
                name: ticket.author?.username || "Unknown User",
                email: ticket.author?.email || "user@example.com"
              },
              project: ticket.projectPost ? {
                id: ticket.projectPost.id,
                name: ticket.projectPost.name
              } : null,
              projectId: String(ticket.projectId),
              createdAt: ticket.createdAt,
              updatedAt: ticket.updatedAt,
              discussion_responses: []
            }));
            
            setBugTickets(transformedBugTickets);
          }
        }
        
        setLoading(false);
      } catch (err) {
        setError('Error fetching user data');
        setLoading(false);
        console.error(err);
      }
    };
    
    fetchUserData();
  }, [clerkUser, isLoaded, syncWithClerkUser]);

  const handleProjectClick = (projectId: number) => {
    router.push(`/project/${projectId}`);
  };

  const handleBugTicketClick = (bugId: string) => {
    router.push(`/bug/${bugId}`);
  };

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-lg">Loading your dashboard...</div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-lg text-red-500">{error}</div>
        </main>
        <Footer />
      </div>
    );
  }

  // Wrap the content in ProtectedPage for client-side auth protection
  return (
    <ProtectedPage>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        
        <main className="flex-grow text-black">
          <div className="max-w-6xl mx-auto p-4">
            <div className="mb-6">
              <h1 className="text-3xl font-bold">Welcome back, {clerkUser?.fullName || clerkUser?.username || 'User'}!</h1>
              <p className="text-gray-600">Here's what's happening with your projects</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-9">
                <h2 className="text-xl font-semibold mb-2">Your Projects</h2>
                <p className="text-3xl font-bold text-blue-600">{projects.length}</p>
              </div>
              
              <div className="bg-white rounded-lg shadow p-9">
                <h2 className="text-xl font-semibold mb-2">Open Bug Reports</h2>
                <p className="text-3xl font-bold text-red-600">
                  {bugTickets.filter(ticket => ticket.status === 'open').length}
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Your Projects</h2>
                  <button 
                    className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-1 px-3 rounded text-sm"
                    onClick={() => router.push('/project/create')}
                  >
                    New Project
                  </button>
                </div>
                
                {projects.length === 0 ? (
                  <p className="text-gray-500">You haven't created any projects yet.</p>
                ) : (
                  <div className="space-y-4">
                    {projects.map(project => (
                      <div 
                        key={project.id} 
                        className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                        onClick={() => handleProjectClick(project.id)}
                      >
                        <h3 className="font-semibold">{project.title}</h3>
                        <p className="text-sm text-gray-600 truncate">{project.description}</p>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xs text-gray-500">
                            Created: {new Date(project.createdAt).toLocaleDateString()}
                          </span>
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            {project.bug_responses.length} bugs
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">Recent Bug Reports</h2>
                
                {bugTickets.length === 0 ? (
                  <p className="text-gray-500">No bug reports found.</p>
                ) : (
                  <div className="space-y-4">
                    {bugTickets.map(ticket => (
                      <div 
                        key={ticket.id} 
                        className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                        onClick={() => handleBugTicketClick(ticket.id)}
                      >
                        <div className="flex justify-between items-start">
                          <h3 className="font-semibold">{ticket.title}</h3>
                          <span className={`text-xs px-2 py-1 rounded ${
                            ticket.severity === 'critical' ? 'bg-red-100 text-red-800' :
                            ticket.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                            ticket.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {ticket.severity}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 truncate mt-1">{ticket.body}</p>
                        {ticket.project && (
                          <p className="text-xs text-blue-600 mt-1">
                            Project: {ticket.project.name}
                          </p>
                        )}
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xs text-gray-500">
                            {new Date(ticket.createdAt).toLocaleDateString()}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded ${
                            ticket.status === 'open' ? 'bg-red-100 text-red-800' :
                            ticket.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                            ticket.status === 'resolved' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {ticket.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
        
        <Footer />
      </div>
    </ProtectedPage>
  );
};

export default UserHomePage;
