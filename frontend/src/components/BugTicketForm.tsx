{/* created with AI assistance */}
import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useParams } from 'next/navigation';

interface BugTicketFormProps {
  isOpen: boolean;
  onClose: () => void;
}

const BugTicketForm: React.FC<BugTicketFormProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const params = useParams();
  const projectId = params.projectId as string;

  const [formData, setFormData] = useState({
    title: '',
    body: '',
    severity: 'MEDIUM',
    bug_link: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      setError("You must be logged in to submit a bug ticket");
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      // Basic validation
      if (!formData.title.trim()) {
        throw new Error('Title is required');
      }
      
      if (!formData.body.trim()) {
        throw new Error('Description is required');
      }
      
      // Prepare the bug ticket data
      const bugTicketData = {
        title: formData.title,
        body: formData.body,
        severity: formData.severity,
        bug_link: formData.bug_link || null,
        projectId: parseInt(projectId),
        authorId: user.id
      };
      
      console.log('Submitting bug ticket:', bugTicketData);
      
      // Submit to API
      const response = await fetch('http://localhost:3002/api/bugTickets/new', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bugTicketData),
      });
      
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Failed to create bug ticket: ${errorData}`);
      }
      
      // Set success state
      setSuccess(true);
      
      // Reset form after successful submission
      setFormData({
        title: '',
        body: '',
        severity: 'MEDIUM',
        bug_link: ''
      });
      
      // Close the modal after a delay
      setTimeout(() => {
        onClose();
        setSuccess(false);
        // Reload the page to show the new bug ticket
        window.location.reload();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Report Bug</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
            aria-label="Close"
          >
            &times;
          </button>
        </div>
        
        <div className="modal-content">
          {success ? (
            <div className="bg-green-50 p-4 rounded-md mb-4">
              <p className="text-green-700">Bug report submitted successfully!</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 p-4 rounded-md">
                  <p className="text-red-700">{error}</p>
                </div>
              )}
              
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-black mb-1">
                  Bug Title*
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black"
                  placeholder="Enter a descriptive title for the bug"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="severity" className="block text-sm font-medium text-black mb-1">
                  Severity*
                </label>
                <select
                  id="severity"
                  name="severity"
                  value={formData.severity}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black"
                  required
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="bug_link" className="block text-sm font-medium text-black mb-1">
                  Bug Link (Optional)
                </label>
                <input
                  id="bug_link"
                  name="bug_link"
                  type="url"
                  value={formData.bug_link}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black"
                  placeholder="URL to the specific file or line of code"
                />
              </div>
              
              <div>
                <label htmlFor="body" className="block text-sm font-medium text-black mb-1">
                  Bug Description*
                </label>
                <textarea
                  id="body"
                  name="body"
                  rows={5}
                  value={formData.body}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black"
                  placeholder="Describe the bug in detail. Include steps to reproduce, expected behavior, and actual behavior."
                  required
                />
              </div>
              
              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Submit Bug Report'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default BugTicketForm;
