'use client';
{/* created with AI assistance */}
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

// Ranking system constants (maintain consistency with profile page)
const RANK_TIERS = [
  { name: "Novice", minPoints: 0, color: "bg-gray-200 text-gray-800", description: "New users just starting their journey." },
  { name: "Explorer", minPoints: 50, color: "bg-green-200 text-green-800", description: "Users who have started contributing to the community." },
  { name: "Contributor", minPoints: 150, color: "bg-blue-200 text-blue-800", description: "Regular contributors with valuable insights." },
  { name: "Expert", minPoints: 300, color: "bg-purple-200 text-purple-800", description: "Experienced users with significant contributions." },
  { name: "Master", minPoints: 600, color: "bg-yellow-200 text-yellow-800", description: "Highly skilled users who are key community members." },
  { name: "Champion", minPoints: 1000, color: "bg-red-200 text-red-800", description: "Elite members who have made exceptional contributions." }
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

export default function RankingSystemPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'calculation'>('overview');
  
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-grow text-black">
        <div className="max-w-4xl mx-auto p-4">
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
            <h1 className="text-3xl font-bold mb-2">Bug Bounty Ranking System</h1>
            <p className="text-gray-600 mb-6">
              Our ranking system rewards users for their contributions to the platform. Earn points by creating projects and reporting bugs to climb through the ranks!
            </p>
            
            <div className="border-b border-gray-200 mb-6">
              <nav className="flex">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`px-6 py-4 text-sm font-medium ${
                    activeTab === 'overview'
                      ? 'border-b-2 border-blue-500 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Rank Overview
                </button>
                <button
                  onClick={() => setActiveTab('calculation')}
                  className={`px-6 py-4 text-sm font-medium ${
                    activeTab === 'calculation'
                      ? 'border-b-2 border-blue-500 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Point Calculation
                </button>
              </nav>
            </div>
            
            {activeTab === 'overview' ? (
              <div>
                <h2 className="text-xl font-semibold mb-4">Rank Tiers</h2>
                <div className="grid gap-4 mb-6">
                  {RANK_TIERS.map((tier, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 flex flex-col md:flex-row md:items-center">
                      <div className="flex-shrink-0 mb-2 md:mb-0 md:mr-4">
                        <span className={`inline-block px-4 py-2 rounded-full font-medium ${tier.color}`}>
                          {tier.name}
                        </span>
                      </div>
                      <div className="flex-grow">
                        <p className="text-gray-700">{tier.description}</p>
                        <p className="text-sm text-gray-500 mt-1">Requires {tier.minPoints} points</p>
                      </div>
                    </div>
                  ))}
                </div>
                
                <h2 className="text-xl font-semibold mb-4">Benefits of Ranking Up</h2>
                <ul className="list-disc pl-5 space-y-2 text-gray-700">
                  <li>Higher ranks show your expertise and contribution level to the community</li>
                  <li>Increased visibility and credibility among other developers</li>
                  <li>Recognition of your commitment to finding and reporting bugs</li>
                  <li>Improved standing when collaborating on projects</li>
                </ul>
              </div>
            ) : (
              <div>
                <h2 className="text-xl font-semibold mb-4">How Points Are Calculated</h2>
                
                <div className="mb-6">
                  <h3 className="font-medium text-lg mb-2">Project Contributions</h3>
                  <div className="bg-blue-50 rounded-lg p-4">
                    <ul className="space-y-2">
                      <li className="flex justify-between">
                        <span>Creating a new project</span>
                        <span className="font-semibold">{POINTS.projects.created} points</span>
                      </li>
                    </ul>
                  </div>
                </div>
                
                <div className="mb-6">
                  <h3 className="font-medium text-lg mb-2">Bug Ticket Submissions</h3>
                  <p className="text-gray-600 mb-3">
                    Points earned for bug tickets depend on the severity level of the reported issue:
                  </p>
                  <div className="bg-red-50 rounded-lg p-4">
                    <ul className="space-y-2">
                      <li className="flex justify-between">
                        <div className="flex items-center">
                          <span className="inline-block w-3 h-3 rounded-full bg-green-500 mr-2"></span>
                          <span>Low Severity Bug</span>
                        </div>
                        <span className="font-semibold">{POINTS.bugTickets.low} points</span>
                      </li>
                      <li className="flex justify-between">
                        <div className="flex items-center">
                          <span className="inline-block w-3 h-3 rounded-full bg-yellow-500 mr-2"></span>
                          <span>Medium Severity Bug</span>
                        </div>
                        <span className="font-semibold">{POINTS.bugTickets.medium} points</span>
                      </li>
                      <li className="flex justify-between">
                        <div className="flex items-center">
                          <span className="inline-block w-3 h-3 rounded-full bg-orange-500 mr-2"></span>
                          <span>High Severity Bug</span>
                        </div>
                        <span className="font-semibold">{POINTS.bugTickets.high} points</span>
                      </li>
                      <li className="flex justify-between">
                        <div className="flex items-center">
                          <span className="inline-block w-3 h-3 rounded-full bg-red-500 mr-2"></span>
                          <span>Critical Severity Bug</span>
                        </div>
                        <span className="font-semibold">{POINTS.bugTickets.critical} points</span>
                      </li>
                    </ul>
                  </div>
                </div>
                
                <div className="bg-gray-100 rounded-lg p-4">
                  <h3 className="font-medium mb-2">Example Calculation</h3>
                  <p className="text-gray-700">A user with 2 projects and 5 bug reports (2 low, 2 medium, 1 high) would have:</p>
                  <ul className="mt-2 space-y-1 text-sm">
                    <li className="flex justify-between">
                      <span>2 projects × {POINTS.projects.created} points</span>
                      <span>{2 * POINTS.projects.created} points</span>
                    </li>
                    <li className="flex justify-between">
                      <span>2 low severity bugs × {POINTS.bugTickets.low} points</span>
                      <span>{2 * POINTS.bugTickets.low} points</span>
                    </li>
                    <li className="flex justify-between">
                      <span>2 medium severity bugs × {POINTS.bugTickets.medium} points</span>
                      <span>{2 * POINTS.bugTickets.medium} points</span>
                    </li>
                    <li className="flex justify-between">
                      <span>1 high severity bug × {POINTS.bugTickets.high} points</span>
                      <span>{1 * POINTS.bugTickets.high} points</span>
                    </li>
                    <li className="flex justify-between border-t border-gray-300 mt-2 pt-2 font-medium">
                      <span>Total</span>
                      <span>
                        {2 * POINTS.projects.created + 
                         2 * POINTS.bugTickets.low + 
                         2 * POINTS.bugTickets.medium + 
                         1 * POINTS.bugTickets.high} points
                      </span>
                    </li>
                  </ul>
                  <p className="mt-3 text-sm text-gray-600">
                    This would give the user a rank of "{
                      RANK_TIERS.find(tier => 
                        (2 * POINTS.projects.created + 
                         2 * POINTS.bugTickets.low + 
                         2 * POINTS.bugTickets.medium + 
                         1 * POINTS.bugTickets.high) >= tier.minPoints && 
                        (2 * POINTS.projects.created + 
                         2 * POINTS.bugTickets.low + 
                         2 * POINTS.bugTickets.medium + 
                         1 * POINTS.bugTickets.high) < (RANK_TIERS.find(t => t.minPoints > tier.minPoints)?.minPoints || Infinity)
                      )?.name
                    }".
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
} 