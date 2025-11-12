{/* created with AI assistance */}
import React from 'react';
import { Bug_Ticket } from '@/types/posts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface BugTicketProps {
  ticket: Bug_Ticket;
}

const BugTicket: React.FC<BugTicketProps> = ({ ticket }) => {
  const router = useRouter();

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
      case 'in-progress':
        return 'bg-purple-100 text-purple-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Format date to a readable string
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Truncate text to a specific length
  const truncateText = (text: string, maxLength: number = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div className="border border-gray-200 rounded-md p-4 mb-3 hover:shadow-md transition-shadow">
      <div className="flex flex-wrap justify-between mb-2">
        <Link href={`/bug/${ticket.id}`} className="text-lg font-medium text-gray-900 hover:text-blue-600">
          {ticket.title}
        </Link>
        <div className="flex space-x-2">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(ticket.severity)}`}>
            {ticket.severity}
          </span>
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(ticket.status)}`}>
            {ticket.status}
          </span>
        </div>
      </div>
      
      <div className="text-sm text-gray-500 mb-2">
        Reported by <span 
          className="text-blue-600 hover:text-blue-800 cursor-pointer hover:underline"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            router.push(`/profile/${ticket.creator.id}`);
          }}
        >
          {ticket.creator.name}
        </span> on {formatDate(ticket.createdAt)}
      </div>
      
      <p className="text-gray-700 mb-3 line-clamp-3 whitespace-pre-line">
        {truncateText(ticket.body)}
      </p>
      
      <div className="flex flex-wrap gap-3">
        {ticket.bug_link && (
          <a 
            href={ticket.bug_link} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-blue-600 hover:underline text-sm flex items-center"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            View bug location
          </a>
        )}
        
        <div className="flex items-center text-gray-500 text-sm">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
          </svg>
          <Link href={`/bug/${ticket.id}`} className="hover:text-blue-600">
            {ticket.discussion_responses && ticket.discussion_responses.length > 0 
              ? `${ticket.discussion_responses.length} comment${ticket.discussion_responses.length !== 1 ? 's' : ''}` 
              : "Add comment"}
          </Link>
        </div>
        
        <Link 
          href={`/bug/${ticket.id}`}
          className="ml-auto text-sm text-blue-600 hover:text-blue-800 flex items-center"
        >
          View details
          <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  );
};

export default BugTicket;
