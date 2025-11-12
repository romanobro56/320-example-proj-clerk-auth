{/* created with AI assistance */}
import React, { useState } from 'react';

interface CommentFormProps {
  onSubmit: (content: string, parentId?: number) => void;
  parentId?: number;
  placeholder?: string;
}

const CommentForm: React.FC<CommentFormProps> = ({ 
  onSubmit, 
  parentId,
  placeholder = "Write your comment here..." 
}) => {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      onSubmit(content, parentId);
      setContent(''); // Reset form after submission
    } catch (error) {
      console.error("Error submitting comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="mb-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={placeholder}
          rows={4}
          className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
          required
        />
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || !content.trim()}
          className={`px-4 py-2 rounded-md text-white font-medium ${
            isSubmitting || !content.trim() 
              ? 'bg-blue-300 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Comment'}
        </button>
      </div>
    </form>
  );
};

export default CommentForm; 