'use client';
{/* Created with AI assistance */}
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Bug_Ticket, DiscussionResponse, Project } from '@/types/posts';
import { useAuth } from '@/context/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BugTicket from '@/components/BugTicket';
import DiscussionResp from '@/components/DiscussionResponse';
import BugTicketForm from '@/components/BugTicketForm';
import CommentForm from '@/components/CommentForm';
import Loading from '@/components/Loading';
import ReportButton from '@/components/ReportButton';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const projectId = params.projectId as string;
  const [project, setProject] = useState<Project | null>(null);
  const [bugTickets, setBugTickets] = useState<Bug_Ticket[]>([]);
  const [discussions, setDiscussions] = useState<DiscussionResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showBugForm, setShowBugForm] = useState<boolean>(false);
  const [showCommentForm, setShowCommentForm] = useState<boolean>(false);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [collapsedThreads, setCollapsedThreads] = useState<Set<number>>(new Set());

  const toggleThreadCollapse = (id: number) => {
    setCollapsedThreads(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  useEffect(() => {
    // Fetch project data, bug tickets, and discussions
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch project data
        const projectResponse = await fetch(`http://localhost:3002/api/projectpost/get/${projectId}`);
        
        if (!projectResponse.ok) {
          throw new Error(`Network response was not ok: ${projectResponse.status}`);
        }
        
        const projectData = await projectResponse.json();
        
        // Fetch user information for the project creator
        let userName = "Unknown User";
        let userEmail = "user@example.com";
        
        try {
          if (projectData.authorId) {
            const userResponse = await fetch(`http://localhost:3002/api/user/get/${projectData.authorId}`);
            if (userResponse.ok) {
              const userData = await userResponse.json();
              if (userData) {
                userName = userData.username || "Unknown User";
                userEmail = userData.email || "user@example.com";
              }
            }
          }
        } catch (error) {
          console.error(`Error fetching creator data:`, error);
        }
        
        // Transform the API response to match the Project type structure
        const transformedProject = {
          id: projectData.id,
          title: projectData.name,
          projectLink: projectData.projectLink,
          description: projectData.projectDescription,
          creator: { 
            id: projectData.authorId,
            name: userName,
            email: userEmail
          },
          createdAt: projectData.createdAt,
          discussion_responses: [],
          bug_responses: []
        };
        
        setProject(transformedProject);
        
        // Fetch bug tickets for this project
        try {
          const bugTicketsResponse = await fetch(`http://localhost:3002/api/bugTickets/project/${projectId}`);
          
          if (bugTicketsResponse.ok) {
            const bugTicketsData = await bugTicketsResponse.json();
            
            // Transform bug ticket data to match the Bug_Ticket type
            const transformedBugTickets = bugTicketsData.map((bug: any) => ({
              id: bug.id,
              title: bug.title,
              body: bug.body,
              severity: bug.severity.toLowerCase(),
              status: bug.status.toLowerCase(),
              bug_link: bug.bug_link,
              creator: {
                id: bug.authorId,
                name: bug.author?.username || "Unknown User",
                email: bug.author?.email || "user@example.com"
              },
              projectId: String(bug.projectId),
              createdAt: bug.createdAt,
              updatedAt: bug.updatedAt,
              discussion_responses: []
            }));
            
            setBugTickets(transformedBugTickets);
          }
        } catch (error) {
          console.error("Error fetching bug tickets:", error);
          // Continue without bug tickets if there's an error
        }
        
        // Fetch discussions for this project
        try {
          const discussionsResponse = await fetch(`http://localhost:3002/api/discussionResponse/project/${projectId}`);
          
          if (discussionsResponse.ok) {
            const discussionsData = await discussionsResponse.json();
            
            // Transform discussion data
            const transformedDiscussions = discussionsData.map((discussion: any) => ({
              id: discussion.id,
              creator: {
                id: discussion.authorId,
                name: discussion.author?.username || "Unknown User",
                email: discussion.author?.email || "user@example.com"
              },
              description: discussion.content,
              discussion_responses: discussion.subThreads?.map((subThread: any) => ({
                id: subThread.id,
                creator: {
                  id: subThread.authorId,
                  name: subThread.author?.username || "Unknown User",
                  email: subThread.author?.email || "user@example.com"
                },
                description: subThread.content,
                discussion_responses: subThread.subThreads?.map((nestedThread: any) => ({
                  id: nestedThread.id,
                  creator: {
                    id: nestedThread.authorId,
                    name: nestedThread.author?.username || "Unknown User",
                    email: nestedThread.author?.email || "user@example.com"
                  },
                  description: nestedThread.content,
                  discussion_responses: [],
                  createdAt: nestedThread.createdAt,
                  updatedAt: nestedThread.updatedAt
                })) || [],
                createdAt: subThread.createdAt,
                updatedAt: subThread.updatedAt
              })) || [],
              createdAt: discussion.createdAt,
              updatedAt: discussion.updatedAt
            }));
            
            setDiscussions(transformedDiscussions);
          }
        } catch (error) {
          console.error("Error fetching discussions:", error);
          // Continue without discussions if there's an error
        }
        
      } catch (err) {
        setError('Error fetching project details');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    // Only run fetch in browser
    if (typeof window !== 'undefined') {
      fetchData();
    }
  }, [projectId]);

  // Function to handle new discussion submission
  const handleDiscussionSubmit = async (commentContent: string, parentId?: number) => {
    if (!user) {
      setError("You must be logged in to comment");
      return;
    }
    
    try {
      const commentData = {
        description: commentContent,
        creator: {
          id: user.id,
          name: user.name,
          email: user.email
        },
        parentId: parentId || null
      };
      
      const response = await fetch(`http://localhost:3002/api/discussionResponse/new/${projectId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(commentData),
      });
      
      if (!response.ok) {
        throw new Error("Failed to add comment");
      }
      
      // Refresh discussions
      const discussionsResponse = await fetch(`http://localhost:3002/api/discussionResponse/project/${projectId}`);
      
      if (discussionsResponse.ok) {
        const discussionsData = await discussionsResponse.json();
        
        // Transform discussion data
        const transformedDiscussions = discussionsData.map((discussion: any) => ({
          id: discussion.id,
          creator: {
            id: discussion.authorId,
            name: discussion.author?.username || "Unknown User",
            email: discussion.author?.email || "user@example.com"
          },
          description: discussion.content,
          discussion_responses: discussion.subThreads?.map((subThread: any) => ({
            id: subThread.id,
            creator: {
              id: subThread.authorId,
              name: subThread.author?.username || "Unknown User",
              email: subThread.author?.email || "user@example.com"
            },
            description: subThread.content,
            discussion_responses: subThread.subThreads?.map((nestedThread: any) => ({
              id: nestedThread.id,
              creator: {
                id: nestedThread.authorId,
                name: nestedThread.author?.username || "Unknown User",
                email: nestedThread.author?.email || "user@example.com"
              },
              description: nestedThread.content,
              discussion_responses: [],
              createdAt: nestedThread.createdAt,
              updatedAt: nestedThread.updatedAt
            })) || [],
            createdAt: subThread.createdAt,
            updatedAt: subThread.updatedAt
          })) || [],
          createdAt: discussion.createdAt,
          updatedAt: discussion.updatedAt
        }));
        
        setDiscussions(transformedDiscussions);
      }
      
      // Reset form
      setShowCommentForm(false);
      setReplyingTo(null);
    } catch (err) {
      console.error("Error adding comment:", err);
      setError("Failed to add comment");
    }
  };

  // Format date to a readable string
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Update router.push calls with browser checks
  const handleClick = (path: string) => {
    if (typeof window !== 'undefined') {
      router.push(path);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-grow">
          <Loading message="Loading project details..." />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-lg text-red-500">
            {error || "Project not found"}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-grow text-black">
        <div className="max-w-4xl mx-auto p-4">
          <h1 className="text-2xl font-bold mb-4">{project.title}</h1>
          
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="font-semibold">Creator:</span>{' '}
                <span 
                  className="text-blue-600 hover:text-blue-800 cursor-pointer hover:underline"
                  onClick={() => handleClick(`/profile/${project.creator.id}`)}
                >
                  {project.creator.name}
                </span>
              </div>
              <ReportButton 
                contentType="project" 
                contentId={project.id} 
                contentTitle={project.title}
              />
            </div>
            <div className="mb-3">
              <span className="font-semibold">Project Link:</span>{' '}
              <a 
                href={project.projectLink} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-blue-500 hover:underline"
              >
                {project.projectLink}
              </a>
            </div>
            <div className="mb-3">
              <span className="font-semibold">Created:</span>{' '}
              {new Date(project.createdAt).toLocaleDateString()}
            </div>
            {project.updatedAt && (
              <div className="mb-3">
                <span className="font-semibold">Updated:</span>{' '}
                {new Date(project.updatedAt).toLocaleDateString()}
              </div>
            )}
            <div>
              <p className="font-semibold mb-1">Description:</p>
              <p>{project.description}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold">Bug Reports ({bugTickets.length})</h2>
                <button 
                  onClick={() => {
                    setShowBugForm(true);
                  }}
                  className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-1 px-3 rounded text-sm"
                >
                  Report Bug
                </button>
              </div>
              {bugTickets.length > 0 ? (
                <div className="space-y-4">
                  {bugTickets.map((bugReport) => (
                <BugTicket key={bugReport.id} ticket={bugReport} />
              ))}
                </div>
              ) : (
                <p className="text-gray-500 italic">No bug reports yet. Be the first to report a bug!</p>
              )}
            </div>
            
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold">Discussions ({discussions.length})</h2>
                {user ? (
                  <button 
                    onClick={() => setShowCommentForm(!showCommentForm)}
                    className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-1 px-3 rounded text-sm"
                  >
                    {showCommentForm ? 'Cancel' : 'Add Comment'}
                  </button>
                ) : (
                  <button 
                    onClick={() => handleClick('/signin')}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-1 px-3 rounded text-sm"
                  >
                    Sign in to comment
                  </button>
                )}
              </div>
              
              {showCommentForm && (
                <div className="mb-6">
                  <CommentForm 
                    onSubmit={handleDiscussionSubmit} 
                    placeholder="Share your thoughts about this project..."
                  />
                </div>
              )}
              
              {discussions.length > 0 ? (
                <div className="space-y-4">
                  {discussions.map((discussion) => (
                    <div key={discussion.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between mb-2">
                        <div 
                          className="font-medium text-blue-600 hover:text-blue-800 cursor-pointer hover:underline"
                          onClick={() => handleClick(`/profile/${discussion.creator.id}`)}
                        >
                          {discussion.creator.name}
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-sm text-gray-500">{formatDate(discussion.createdAt)}</div>
                          <ReportButton 
                            contentType="discussion" 
                            contentId={discussion.id}
                            contentTitle={discussion.description.substring(0, 30) + (discussion.description.length > 30 ? '...' : '')}
                            iconOnly={true}
                          />
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center mb-3">
                        <p className="whitespace-pre-line">{discussion.description}</p>
                        {discussion.discussion_responses && discussion.discussion_responses.length > 0 && (
                          <button 
                            onClick={() => toggleThreadCollapse(parseInt(discussion.id))}
                            className="ml-2 text-xs text-gray-500 hover:text-gray-700 focus:outline-none"
                          >
                            {collapsedThreads.has(parseInt(discussion.id)) ? 'Expand' : 'Collapse'}
                          </button>
                        )}
                      </div>
                      
                      {user && (
                        <div className="mb-3">
                          {replyingTo === parseInt(discussion.id) ? (
                            <div className="mt-2">
                              <CommentForm 
                                onSubmit={(content) => handleDiscussionSubmit(content, parseInt(discussion.id))}
                                placeholder="Write your reply..." 
                              />
                              <div className="flex justify-end mt-2">
                                <button
                                  onClick={() => setReplyingTo(null)}
                                  className="text-sm text-gray-500 hover:text-gray-700"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setReplyingTo(parseInt(discussion.id))}
                              className="text-sm text-blue-500 hover:text-blue-700"
                            >
                              Reply
                            </button>
                          )}
                        </div>
                      )}
                      
                      {discussion.discussion_responses && 
                       discussion.discussion_responses.length > 0 && 
                       !collapsedThreads.has(parseInt(discussion.id)) && (
                        <div className="mt-4 pl-4 border-l-2 border-gray-200">
                          <div className="text-sm text-gray-500 mb-2">
                            {discussion.discussion_responses.length} replies
                          </div>
                          {discussion.discussion_responses.map((reply) => (
                            <div key={reply.id} className="mb-3 pt-2">
                              <div className="flex justify-between mb-1">
                                <div 
                                  className="font-medium text-sm text-blue-600 hover:text-blue-800 cursor-pointer hover:underline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleClick(`/profile/${reply.creator.id}`);
                                  }}
                                >
                                  {reply.creator.name}
                                </div>
                                <div className="flex items-center space-x-2">
                                  <div className="text-xs text-gray-500">{formatDate(reply.createdAt)}</div>
                                  <ReportButton 
                                    contentType="discussion" 
                                    contentId={reply.id}
                                    contentTitle={reply.description.substring(0, 20) + (reply.description.length > 20 ? '...' : '')}
                                    iconOnly={true}
                                    className="scale-75"
                                  />
                                </div>
                              </div>
                              <p className="text-sm whitespace-pre-line mb-2">{reply.description}</p>
                              
                              {reply.discussion_responses && reply.discussion_responses.length > 0 && (
                                <div className="mt-2 pl-4 border-l-2 border-gray-200">
                                  <div className="text-xs text-gray-500 mb-1">
                                    {reply.discussion_responses.length} replies
                                  </div>
                                  {reply.discussion_responses.map((nestedReply) => (
                                    <div key={nestedReply.id} className="mb-2 pt-1">
                                      <div className="flex justify-between mb-1">
                                        <div 
                                          className="font-medium text-xs text-blue-600 hover:text-blue-800 cursor-pointer hover:underline"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleClick(`/profile/${nestedReply.creator.id}`);
                                          }}
                                        >
                                          {nestedReply.creator.name}
                                        </div>
                                        <div className="flex items-center space-x-2">
                                          <div className="text-xs text-gray-500">{formatDate(nestedReply.createdAt)}</div>
                                          <ReportButton 
                                            contentType="discussion" 
                                            contentId={nestedReply.id}
                                            contentTitle={nestedReply.description.substring(0, 20) + (nestedReply.description.length > 20 ? '...' : '')}
                                            iconOnly={true}
                                            className="scale-75"
                                          />
                                        </div>
                                      </div>
                                      <p className="text-xs whitespace-pre-line">{nestedReply.description}</p>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic">No discussions yet. Start a conversation about this project!</p>
              )}
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
      
      {/* Bug Ticket Form Modal */}
      <BugTicketForm 
        isOpen={showBugForm} 
        onClose={() => setShowBugForm(false)} 
      />
    </div>
  );
} 
