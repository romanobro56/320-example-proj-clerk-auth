'use client';
{/*created with AI assistance*/}
import { useState } from 'react';
import ReportModal from './ReportModal';

interface ReportButtonProps {
  contentType: 'discussion' | 'bug' | 'project';
  contentId: string | number;
  contentTitle?: string;
  className?: string;
  iconOnly?: boolean;
}

export default function ReportButton({
  contentType,
  contentId,
  contentTitle = '',
  className = '',
  iconOnly = false
}: ReportButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsModalOpen(true);
  };

  return (
    <>
      <button
        onClick={openModal}
        className={`text-gray-500 hover:text-red-500 flex items-center text-sm ${className}`}
        title={`Report this ${contentType}`}
      >
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        {!iconOnly && <span>Report</span>}
      </button>

      <ReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        contentType={contentType}
        contentId={contentId}
        contentTitle={contentTitle}
      />
    </>
  );
} 