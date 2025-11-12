import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DiscussionResponse as DiscussionResponseType } from '@/types/posts';
import { parseISOString, formatDate } from '@/utils/time';
import ReportButton from './ReportButton';

interface DiscussionResponseProps {
  response: DiscussionResponseType;
}

const DiscussionResponse: React.FC<DiscussionResponseProps> = ({ response }) => {
  const router = useRouter();
  const [showReplies, setShowReplies] = useState(false);
  
  return (
    <div className="border-l-2 border-gray-300 pl-4 mb-4">
      <div className="flex justify-between items-center mb-2">
        <div 
          className="font-medium text-blue-600 hover:text-blue-800 cursor-pointer hover:underline"
          onClick={() => router.push(`/profile/${response.creator.id}`)}
        >
          {response.creator.name}
        </div>
        <div className="flex items-center space-x-2">
          <div className="text-xs text-gray-500">{formatDate(parseISOString(response.createdAt))}</div>
          <ReportButton 
            contentType="discussion" 
            contentId={response.id}
            contentTitle={response.description.substring(0, 20) + (response.description.length > 20 ? '...' : '')}
            iconOnly={true}
            className="scale-75"
          />
        </div>
      </div>
      
      <p className="text-sm whitespace-pre-line mb-2">{response.description}</p>
      
      {response.discussion_responses.length > 0 && (
        <div className="mt-2">
          <button 
            className="text-sm text-blue-600 hover:text-blue-800 focus:outline-none"
            onClick={() => setShowReplies(!showReplies)}
          >
            {showReplies ? 'Hide replies' : `Show replies (${response.discussion_responses.length})`}
          </button>
          
          {showReplies && (
            <div className="pl-4 mt-2">
              {response.discussion_responses.map((childResponse) => (
                <DiscussionResponse key={childResponse.id} response={childResponse} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DiscussionResponse;
