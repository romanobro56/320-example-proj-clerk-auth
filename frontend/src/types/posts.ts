import { User, ticket } from ".";
import { Timestamp } from "./timestamp";

// API response interfaces
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
  success: boolean;
}

// Form state interfaces
export interface FormState {
  isSubmitting: boolean;
  error: string | null;
  success: boolean;
} 

export interface Project {
    id: number;
    title: string;
    creator: User;
    discussion_responses: Array<DiscussionResponse>;
    bug_responses: Array<Bug_Ticket>;
    projectLink: string;
    description: string;
    createdAt: Timestamp;
    updatedAt?: Timestamp;
}

export interface DiscussionResponse {
    id: string;
    creator: User;
    description: string;
    discussion_responses: Array<DiscussionResponse>;
    createdAt: Timestamp;
    updatedAt?: Timestamp;
}

export interface Bug_Ticket extends ticket {
    severity: 'low' | 'medium' | 'high' | 'critical';
    status: 'open' | 'in-progress' | 'resolved' | 'closed';
    bug_link?: string;
    discussion_responses: Array<DiscussionResponse>;
    project?: {
        id: number;
        name: string;
    };
}


