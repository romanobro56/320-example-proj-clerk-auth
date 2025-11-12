'use client';
{/* created with AI assistance */}
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Project, Bug_Ticket } from '@/types/posts';
import { User } from '@/types';
import Loading from '@/components/Loading';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

// Ranking system constants
const RANK_TIERS = [
  { name: "Novice", minPoints: 0, color: "bg-gray-200 text-gray-800" },
  { name: "Explorer", minPoints: 50, color: "bg-green-200 text-green-800" },
  { name: "Contributor", minPoints: 150, color: "bg-blue-200 text-blue-800" },
  { name: "Expert", minPoints: 300, color: "bg-purple-200 text-purple-800" },
  { name: "Master", minPoints: 600, color: "bg-yellow-200 text-yellow-800" },
  { name: "Champion", minPoints: 1000, color: "bg-red-200 text-red-800" }
];

// Points system
const POINTS = {
  projects: {
    created: 30,
  },
  bugTickets: {
    low: 10,
    medium: 20,
    high: 30,
    critical: 50
  }
};

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const userId = params.userId as string;
  
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [bugTickets, setBugTickets] = useState<Bug_Ticket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'projects' | 'tickets'>('projects');
  const [userPoints, setUserPoints] = useState<number>(0);
  const [userRank, setUserRank] = useState<{ name: string; color: string }>({ name: "Novice", color: "bg-gray-200 text-gray-800" });
  const [pointsBreakdown, setPointsBreakdown] = useState<{ category: string; points: number; calculation: string }[]>([]);

  // Calculate user rank based on points
  const calculateRank = (points: number) => {
    // Find the highest tier the user qualifies for
    const tier = [...RANK_TIERS].reverse().find(tier => points >= tier.minPoints);
    return tier || RANK_TIERS[0];
  };

  // Calculate user points from projects and bug tickets
  const calculatePoints = (projects: Project[], bugTickets: Bug_Ticket[]) => {
    let totalPoints = 0;
    const breakdown: { category: string; points: number; calculation: string }[] = [];
    
    // Points from projects
    const projectPoints = projects.length * POINTS.projects.created;
    totalPoints += projectPoints;
    breakdown.push({ 
      category: "Projects Created", 
      points: projectPoints,
      calculation: `${POINTS.projects.created} × ${projects.length}`
    });
    
    // Points from bug tickets
    let lowBugPoints = 0;
    let mediumBugPoints = 0;
    let highBugPoints = 0;
    let criticalBugPoints = 0;
    
    // Track counts for each type
    let lowCount = 0;
    let mediumCount = 0;
    let highCount = 0;
    let criticalCount = 0;
    
    bugTickets.forEach(ticket => {
      switch(ticket.severity.toLowerCase()) {
        case 'low':
          lowBugPoints += POINTS.bugTickets.low;
          lowCount++;
          break;
        case 'medium':
          mediumBugPoints += POINTS.bugTickets.medium;
          mediumCount++;
          break;
        case 'high':
          highBugPoints += POINTS.bugTickets.high;
          highCount++;
          break;
        case 'critical':
          criticalBugPoints += POINTS.bugTickets.critical;
          criticalCount++;
          break;
      }
    });
    
    if (lowBugPoints > 0) breakdown.push({ 
      category: "Low Severity Bugs", 
      points: lowBugPoints,
      calculation: `${POINTS.bugTickets.low} × ${lowCount}`
    });
    
    if (mediumBugPoints > 0) breakdown.push({ 
      category: "Medium Severity Bugs", 
      points: mediumBugPoints,
      calculation: `${POINTS.bugTickets.medium} × ${mediumCount}`
    });
    
    if (highBugPoints > 0) breakdown.push({ 
      category: "High Severity Bugs", 
      points: highBugPoints,
      calculation: `${POINTS.bugTickets.high} × ${highCount}`
    });
    
    if (criticalBugPoints > 0) breakdown.push({ 
      category: "Critical Severity Bugs", 
      points: criticalBugPoints,
      calculation: `${POINTS.bugTickets.critical} × ${criticalCount}`
    });
    
    totalPoints += lowBugPoints + mediumBugPoints + highBugPoints + criticalBugPoints;
    
    return { totalPoints, breakdown };
  };

  useEffect(() => {
    const fetchUserData = async () => {
      if (!userId) return;
      
      setLoading(true);
      try {
        // Fetch user profile
        const userResponse = await fetch(`http://localhost:3002/api/user/get/${userId}`);
        if (!userResponse.ok) {
          throw new Error("Failed to fetch user data");
        }
        
        const userData = await userResponse.json();
        if (!userData) {
          throw new Error("User not found");
        }
        
        const transformedUser: User = {
          id: userData.clerkId,
          name: userData.username || "Unknown User",
          email: userData.email || "",
          role: userData.role?.toLowerCase() || "developer",
          createdAt: userData.createdAt
        };
        
        setUser(transformedUser);
        
        // Fetch user's projects
        const projectsResponse = await fetch(`http://localhost:3002/api/projectpost/user/${userId}`);
        let projectsData: Project[] = [];
        if (projectsResponse.ok) {
          const projectsRawData = await projectsResponse.json();
          // Transform the projects data to match our frontend model
          projectsData = projectsRawData.map((project: any) => ({
            id: project.id,
            title: project.name, // Map name to title
            creator: {
              id: project.authorId,
              name: project.author?.username || "Unknown User",
              email: project.author?.email || "user@example.com"
            },
            projectLink: project.projectLink,
            description: project.projectDescription,
            createdAt: project.createdAt,
            updatedAt: project.updatedAt,
            discussion_responses: project.discussions || [],
            bug_responses: project.bugTickets || []
          }));
          setProjects(projectsData);
        }
        
        // Fetch user's bug tickets
        const ticketsResponse = await fetch(`http://localhost:3002/api/bugTickets/user/${userId}`);
        let ticketsData: Bug_Ticket[] = [];
        if (ticketsResponse.ok) {
          ticketsData = await ticketsResponse.json();
          setBugTickets(ticketsData);
        }

        // Calculate rank and points
        const { totalPoints, breakdown } = calculatePoints(projectsData, ticketsData);
        setUserPoints(totalPoints);
        setPointsBreakdown(breakdown);
        setUserRank(calculateRank(totalPoints));
        
      } catch (err: any) {
        console.error("Error fetching user data:", err);
        setError(err.message || "Failed to load user data");
      } finally {
        setLoading(false);
      }
    };
    
    fetchUserData();
  }, [userId]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  // Calculate progress to next rank
  const getNextRankProgress = () => {
    const currentRankIndex = RANK_TIERS.findIndex(tier => tier.name === userRank.name);
    if (currentRankIndex >= RANK_TIERS.length - 1) {
      // Highest rank achieved
      return { percent: 100, nextRank: null, pointsNeeded: 0 };
    }
    
    const nextRank = RANK_TIERS[currentRankIndex + 1];
    const currentRankMin = RANK_TIERS[currentRankIndex].minPoints;
    const pointsNeeded = nextRank.minPoints - userPoints;
    const rangeSize = nextRank.minPoints - currentRankMin;
    const progress = ((userPoints - currentRankMin) / rangeSize) * 100;
    
    return {
      percent: Math.min(Math.max(progress, 0), 100),
      nextRank,
      pointsNeeded
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-grow">
          <Loading message="Loading profile..." />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-lg text-red-500">
            {error || "User not found"}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Check if viewing your own profile
  const isOwnProfile = currentUser && currentUser.id === userId;
  
  // Get next rank progress data
  const rankProgress = getNextRankProgress();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-grow text-black">
        <div className="max-w-6xl mx-auto p-4">
          <div className="mb-4">
            <button 
              onClick={() => router.back()}
              className="flex items-center text-blue-600 hover:text-blue-800"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center">
                  <h1 className="text-3xl font-bold">{user.name}</h1>
                  <span className={`ml-3 px-3 py-1 rounded-full text-sm font-medium ${userRank.color}`}>
                    {userRank.name}
                  </span>
                  <Link href="/ranks" className="ml-2 text-blue-500 hover:text-blue-700 text-sm underline">
                    What's this?
                  </Link>
                </div>
                {isOwnProfile && (
                  <p className="text-gray-600">{user.email}</p>
                )}
                <p className="text-gray-600 capitalize">Role: {user.role || 'Developer'}</p>
                {user.createdAt && (
                  <p className="text-gray-600 text-sm">Member since {formatDate(user.createdAt)}</p>
                )}
              </div>
              <div className="mt-4 md:mt-0">
                <div className="flex flex-col">
                  <div className="flex space-x-2 mb-2">
                    <div className="bg-blue-100 text-blue-800 py-1 px-3 rounded-full text-sm font-medium">
                      {projects.length} Projects
                    </div>
                    <div className="bg-green-100 text-green-800 py-1 px-3 rounded-full text-sm font-medium">
                      {bugTickets.length} Bug Reports
                    </div>
                  </div>
                  <div className="text-center font-semibold">
                    {userPoints} Points
                  </div>
                </div>
              </div>
            </div>
            
            {/* Rank progress */}
            {rankProgress.nextRank && (
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>{userRank.name}</span>
                  <span>{rankProgress.nextRank.name} ({rankProgress.pointsNeeded} points needed)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-blue-600 h-2.5 rounded-full" 
                    style={{ width: `${rankProgress.percent}%` }}
                  ></div>
                </div>
              </div>
            )}
            
            {/* Points breakdown collapsible */}
            {pointsBreakdown.length > 0 && (
              <div className="mt-4">
                <details className="bg-gray-50 rounded-md p-2">
                  <summary className="cursor-pointer font-medium">Points Breakdown</summary>
                  <div className="mt-2 pl-2">
                    <ul className="space-y-1">
                      {pointsBreakdown.map((item, index) => (
                        <li key={index} className="flex justify-between text-sm">
                          <span>{item.category}</span>
                          <span className="font-medium">{item.calculation} = {item.points} pts</span>
                        </li>
                      ))}
                      <li className="flex justify-between text-sm font-bold border-t border-gray-200 pt-1 mt-1">
                        <span>Total</span>
                        <span>{userPoints} pts</span>
                      </li>
                    </ul>
                  </div>
                </details>
              </div>
            )}
          </div>
          
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="border-b border-gray-200">
              <nav className="flex">
                <button
                  onClick={() => setActiveTab('projects')}
                  className={`px-6 py-4 text-sm font-medium ${
                    activeTab === 'projects'
                      ? 'border-b-2 border-blue-500 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Projects ({projects.length})
                </button>
                <button
                  onClick={() => setActiveTab('tickets')}
                  className={`px-6 py-4 text-sm font-medium ${
                    activeTab === 'tickets'
                      ? 'border-b-2 border-blue-500 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Bug Reports ({bugTickets.length})
                </button>
              </nav>
            </div>
            
            <div className="p-4">
              {activeTab === 'projects' ? (
                projects.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4">
                    {projects.map((project) => (
                      <div 
                        key={project.id}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                        onClick={() => router.push(`/project/${project.id}`)}
                      >
                        <div className="flex justify-between">
                          <h3 className="text-lg font-semibold text-blue-600">{project.title}</h3>
                          <span className="text-sm text-green-600 font-medium">+{POINTS.projects.created} pts</span>
                        </div>
                        <p className="text-gray-600 text-sm mt-1">
                          Created on {formatDate(project.createdAt)}
                        </p>
                        <p className="mt-2 text-gray-800 line-clamp-2">{project.description}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {project.projectLink && (
                            <a 
                              href={project.projectLink} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-blue-500 hover:text-blue-700 text-sm flex items-center"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                              Project Link
                            </a>
                          )}
                          <span className="text-gray-500 text-sm flex items-center">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                            </svg>
                            {project.discussion_responses?.length || 0} discussions
                          </span>
                          <span className="text-gray-500 text-sm flex items-center">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {project.bug_responses?.length || 0} bug reports
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>This user hasn't created any projects yet.</p>
                  </div>
                )
              ) : (
                bugTickets.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4">
                    {bugTickets.map((ticket) => (
                      <div 
                        key={ticket.id}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                        onClick={() => router.push(`/bug/${ticket.id}`)}
                      >
                        <div className="flex justify-between items-start">
                          <h3 className="text-lg font-semibold text-blue-600">{ticket.title}</h3>
                          <div className="flex space-x-2 items-center">
                            <span className="text-sm text-green-600 font-medium">
                              +{POINTS.bugTickets[ticket.severity as keyof typeof POINTS.bugTickets]} pts
                            </span>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full
                              ${ticket.severity === 'low' ? 'bg-green-100 text-green-800' : 
                                ticket.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                ticket.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                                'bg-red-100 text-red-800'}`}
                            >
                              {ticket.severity}
                            </span>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full
                              ${ticket.status === 'open' ? 'bg-blue-100 text-blue-800' : 
                                ticket.status.includes('progress') ? 'bg-purple-100 text-purple-800' :
                                ticket.status === 'resolved' ? 'bg-green-100 text-green-800' :
                                'bg-gray-100 text-gray-800'}`}
                            >
                              {ticket.status.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                        <p className="text-gray-600 text-sm mt-1">
                          Reported on {formatDate(ticket.createdAt)}
                        </p>
                        <p className="mt-2 text-gray-800 line-clamp-2">{ticket.body}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>This user hasn't reported any bugs yet.</p>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
} 