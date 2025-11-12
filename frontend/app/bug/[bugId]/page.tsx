'use client';
{/* created with AI assistance */}

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Bug_Ticket, DiscussionResponse } from '@/types/posts';
import { useAuth } from '@/context/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CommentForm from '../../../src/components/CommentForm';
import Loading from '@/components/Loading';
import ReportButton from '@/components/ReportButton';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

export default function BugTicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const bugId = params.bugId as string;
  
  const [bugTicket, setBugTicket] = useState<Bug_Ticket | null>(null);
  const [comments, setComments] = useState<DiscussionResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showCommentForm, setShowCommentForm] = useState<boolean>(false);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [collapsedThreads, setCollapsedThreads] = useState<Set<number>>(new Set());
  const [isProjectCreator, setIsProjectCreator] = useState<boolean>(false);
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);
  const [statusUpdateError, setStatusUpdateError] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string>('');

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
    // Fetch bug ticket data and comments
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch bug ticket data
        const bugResponse = await fetch(`http://localhost:3002/api/bugTickets/get/${bugId}`);
        
        if (!bugResponse.ok) {
          throw new Error(`Network response was not ok: ${bugResponse.status}`);
        }
        
        const bugData = await bugResponse.json();
        
        // Transform bug data to match Bug_Ticket type
        const transformedBug = {
          id: bugData.id,
          title: bugData.title,
          body: bugData.body,
          severity: bugData.severity.toLowerCase(),
          status: bugData.status.toLowerCase().replace('-', '_'),
          bug_link: bugData.bug_link,
          creator: {
            id: bugData.authorId,
            name: bugData.author?.username || "Unknown User",
            email: bugData.author?.email || "user@example.com"
          },
          projectId: String(bugData.projectId),
          createdAt: bugData.createdAt,
          updatedAt: bugData.updatedAt,
          discussion_responses: []
        };
        
        console.log("Original bug status:", bugData.status);
        console.log("Transformed bug status:", transformedBug.status);
        
        setBugTicket(transformedBug);
        setSelectedStatus(transformedBug.status);
        
        // Check if the current user is the project creator
        if (user && bugData.projectId) {
          try {
            const projectResponse = await fetch(`http://localhost:3002/api/projectpost/get/${bugData.projectId}`);
            if (projectResponse.ok) {
              const projectData = await projectResponse.json();
              setIsProjectCreator(projectData.authorId === user.id);
            }
          } catch (error) {
            console.error("Error checking project creator:", error);
          }
        }
        
        // Fetch comments for this bug ticket
        try {
          const commentsResponse = await fetch(`http://localhost:3002/api/bugTickets/get/thread/${bugId}`);
          
          if (commentsResponse.ok) {
            const commentsData = await commentsResponse.json();
            
            // Transform comment data to match DiscussionResponse type
            const transformedComments = commentsData.map((comment: any) => ({
              id: comment.id,
              creator: {
                id: comment.authorId,
                name: comment.author?.username || "Unknown User",
                email: comment.author?.email || "user@example.com"
              },
              description: comment.content,
              discussion_responses: comment.subThreads?.map((subThread: any) => ({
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
              createdAt: comment.createdAt,
              updatedAt: comment.updatedAt
            }));
            
            setComments(transformedComments);
          }
        } catch (error) {
          console.error("Error fetching comments:", error);
          // Continue without comments if there's an error
        }
        
      } catch (err) {
        setError('Error fetching bug ticket details');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    // Only run fetch in browser
    if (typeof window !== 'undefined') {
      fetchData();
    }
  }, [bugId]);

  // Function to handle new comment submission
  const handleCommentSubmit = async (commentContent: string, parentId?: number) => {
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
      
      const response = await fetch(`http://localhost:3002/api/bugTickets/new/thread/${bugId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(commentData),
      });
      
      if (!response.ok) {
        throw new Error("Failed to add comment");
      }
      
      // Refresh comments
      const commentsResponse = await fetch(`http://localhost:3002/api/bugTickets/get/thread/${bugId}`);
      
      if (commentsResponse.ok) {
        const commentsData = await commentsResponse.json();
        
        // Transform comment data
        const transformedComments = commentsData.map((comment: any) => ({
          id: comment.id,
          creator: {
            id: comment.authorId,
            name: comment.author?.username || "Unknown User",
            email: comment.author?.email || "user@example.com"
          },
          description: comment.content,
          discussion_responses: comment.subThreads?.map((subThread: any) => ({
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
          createdAt: comment.createdAt,
          updatedAt: comment.updatedAt
        }));
        
        setComments(transformedComments);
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

  // Helper function to get severity color
  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'critical':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Helper function to get status color
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-purple-100 text-purple-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Handle status update
  const handleStatusUpdate = async () => {
    if (!user || !bugTicket) return;
    
    setUpdatingStatus(true);
    setStatusUpdateError(null);
    
    try {
      // Make sure the backend server is running
      const apiUrl = `http://localhost:3002/api/bugTickets/status/${bugId}`;
      
      // Convert in_progress to IN_PROGRESS for backend
      let statusForBackend = selectedStatus.toUpperCase();
      
      console.log("Selected status:", selectedStatus);
      console.log("Status for backend:", statusForBackend);
      
      const response = await fetch(apiUrl, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          status: statusForBackend,
          userId: user.id
        }),
      });
      
      // If server is unreachable, a TypeError will be thrown before this point
      
      // Check if the response is not ok
      if (!response.ok) {
        const contentType = response.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to update status');
        } else {
          // For HTML or other non-JSON responses
          const errorText = await response.text();
          console.error("Non-JSON error response:", errorText);
          throw new Error('Server returned an unexpected response. Is the backend server running?');
        }
      }
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const responseText = await response.text();
        console.error("Unexpected content type:", contentType, "Response:", responseText);
        throw new Error('Unexpected response format from server');
      }
      
      const updatedTicket = await response.json();
      console.log("Status updated successfully:", updatedTicket);
      
      // Update local state with new status
      setBugTicket(prev => {
        if (!prev) return null;
        return {
          ...prev,
          status: updatedTicket.status.toLowerCase().replace('-', '_')
        };
      });
      
    } catch (err: any) {
      console.error("Error updating status:", err);
      if (err instanceof TypeError && err.message.includes('fetch')) {
        setStatusUpdateError('Could not connect to the server. Please ensure the backend is running.');
      } else {
        setStatusUpdateError(err.message || 'Failed to update status');
      }
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Update router navigation with browser checks
  const handleNavigation = (path: string) => {
    if (typeof window !== 'undefined') {
      router.push(path);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-grow">
          <Loading message="Loading bug details..." />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !bugTicket) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-lg text-red-500">
            {error || "Bug ticket not found"}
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
          <div className="mb-4">
            <button 
              onClick={() => handleNavigation(`/project/${bugTicket.projectId}`)}
              className="flex items-center text-blue-600 hover:text-blue-800"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Project
            </button>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex flex-wrap justify-between items-center mb-4">
              <div className="flex items-center">
                <div className="relative w-10 h-10 mr-3">
                  <Image 
                    src="/Colored_Bug.png" 
                    alt="Bug" 
                    width={40}
                    height={40}
                  />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-1">{bugTicket.title}</h1>
                  <div className="flex flex-wrap items-center text-sm text-gray-500 gap-2">
                    <span>Reported by {' '}
                      <Link 
                        href={`/profile/${bugTicket.creator.id}`}
                        className="text-blue-500 hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {bugTicket.creator.name}
                      </Link>
                    </span>
                    <span>•</span>
                    <span>{formatDate(bugTicket.createdAt)}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end space-y-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSeverityColor(bugTicket.severity)}`}>
                  {bugTicket.severity.charAt(0).toUpperCase() + bugTicket.severity.slice(1)} Severity
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(bugTicket.status)}`}>
                  {bugTicket.status.replace('_', ' ').charAt(0).toUpperCase() + bugTicket.status.replace('_', ' ').slice(1)}
                </span>
              </div>
            </div>
            
            <div className="text-sm text-gray-500 mb-4">
              Reported by <span 
                className="text-blue-600 hover:text-blue-800 cursor-pointer hover:underline"
                onClick={() => handleNavigation(`/profile/${bugTicket.creator.id}`)}
              >
                {bugTicket.creator.name}
              </span> on {formatDate(bugTicket.createdAt)}
            </div>
            
            <div className="prose max-w-none mb-6">
              <p className="whitespace-pre-line">{bugTicket.body}</p>
            </div>
            
            <div className="flex justify-end mb-4">
              <ReportButton 
                contentType="bug" 
                contentId={bugTicket.id} 
                contentTitle={bugTicket.title}
              />
            </div>
            
            {bugTicket.bug_link && (
              <div className="mb-4 p-3 bg-gray-50 rounded-md">
                <h3 className="text-sm font-medium text-gray-700 mb-1">Bug Location:</h3>
                <a 
                  href={bugTicket.bug_link} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-blue-600 hover:underline break-all flex items-center"
                >
                  <svg className="w-4 h-4 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  {bugTicket.bug_link}
                </a>
              </div>
            )}
            
            {/* Status Update Section for Project Creators */}
            {isProjectCreator && (
              <div className="mt-4 p-4 border border-gray-200 rounded-md">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Update Bug Status</h3>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={updatingStatus}
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                  <button
                    onClick={handleStatusUpdate}
                    disabled={updatingStatus || bugTicket.status === selectedStatus}
                    className={`px-4 py-2 rounded-md text-sm font-medium ${
                      updatingStatus || bugTicket.status === selectedStatus
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {updatingStatus ? 'Updating...' : 'Update Status'}
                  </button>
                </div>
                {statusUpdateError && (
                  <p className="mt-2 text-sm text-red-600">{statusUpdateError}</p>
                )}
              </div>
            )}
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Comments ({comments.length})</h2>
              {user ? (
                <button 
                  onClick={() => setShowCommentForm(!showCommentForm)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  {showCommentForm ? 'Cancel' : 'Add Comment'}
                </button>
              ) : (
                <button 
                  onClick={() => handleNavigation('/signin')}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-md text-sm font-medium"
                >
                  Sign in to comment
                </button>
              )}
            </div>
            
            {showCommentForm && (
              <div className="mb-6">
                <CommentForm onSubmit={handleCommentSubmit} />
              </div>
            )}
            
            {comments.length > 0 ? (
              <div className="space-y-6">
                {comments.map((comment) => (
                  <div key={comment.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between mb-2">
                      <div 
                        className="font-medium text-blue-600 hover:text-blue-800 cursor-pointer hover:underline"
                        onClick={() => handleNavigation(`/profile/${comment.creator.id}`)}
                      >
                        {comment.creator.name}
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-sm text-gray-500">{formatDate(comment.createdAt)}</div>
                        <ReportButton 
                          contentType="discussion" 
                          contentId={comment.id}
                          contentTitle={comment.description.substring(0, 30) + (comment.description.length > 30 ? '...' : '')}
                          iconOnly={true}
                        />
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center mb-3">
                      <p className="whitespace-pre-line">{comment.description}</p>
                      {comment.discussion_responses && comment.discussion_responses.length > 0 && (
                        <button 
                          onClick={() => toggleThreadCollapse(parseInt(comment.id))}
                          className="ml-2 text-xs text-gray-500 hover:text-gray-700 focus:outline-none"
                        >
                          {collapsedThreads.has(parseInt(comment.id)) ? 'Expand' : 'Collapse'}
                        </button>
                      )}
                    </div>
                    
                    {user && (
                      <div className="mb-3">
                        {replyingTo === parseInt(comment.id) ? (
                          <div className="mt-2">
                            <CommentForm 
                              onSubmit={(content: string) => handleCommentSubmit(content, parseInt(comment.id))}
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
                            onClick={() => setReplyingTo(parseInt(comment.id))}
                            className="text-sm text-blue-500 hover:text-blue-700"
                          >
                            Reply
                          </button>
                        )}
                      </div>
                    )}
                    
                    {comment.discussion_responses && 
                     comment.discussion_responses.length > 0 && 
                     !collapsedThreads.has(parseInt(comment.id)) && (
                      <div className="mt-4 pl-4 border-l-2 border-gray-200">
                        <div className="text-sm text-gray-500 mb-2">
                          {comment.discussion_responses.length} replies
                        </div>
                        {comment.discussion_responses.map((reply) => (
                          <div key={reply.id} className="mb-3 pt-2">
                            <div className="flex justify-between mb-1">
                              <div 
                                className="font-medium text-sm text-blue-600 hover:text-blue-800 cursor-pointer hover:underline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleNavigation(`/profile/${reply.creator.id}`);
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
                                          handleNavigation(`/profile/${nestedReply.creator.id}`);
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
              <div className="text-center py-8 text-gray-500">
                No comments yet. Be the first to comment!
              </div>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
} 