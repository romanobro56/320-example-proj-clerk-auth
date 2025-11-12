// defined interfaces for the frontend
// post requests should contain data using these formats

export interface User {
    id: string;
    name: string;
    email: string;
    role?: 'admin' | 'developer';
    createdAt?: Timestamp;
}

export interface ticket {
    id: string;
    body: string;
    title: string;
    creator: User;
    projectId: string;
    createdAt: Timestamp;
    updatedAt?: Timestamp;
}

export interface Project {
    id: string;
    title: string;
    creator: User;
    discussion_responses: Array<DiscussionResponse>;
    bug_responses: Array<Bug_Ticket>;
    projectLink: string;
    description: string;
    createdAt: Timestamp;
    updatedAt?: Timestamp;
}

// a discussion post can be made on either a project or a bug ticket for a project
// it may also have subthreads responding to it
// if it has no subthreads just leave the array empty
export interface DiscussionResponse {
    id: string;
    creator: User;
    description: string;
    discussion_responses: Array<DiscussionResponse>;
    parentId?: string;
    createdAt: Timestamp;
    updatedAt?: Timestamp;
}

export interface Bug_Ticket extends ticket {
    severity: 'low' | 'medium' | 'high' | 'critical';
    status: 'open' | 'in-progress' | 'resolved' | 'closed';
    bug_link?: string;
    discussion_responses: Array<DiscussionResponse>;
    /* images later */
}

// ISO 8601 date format: YYYY-MM-DDTHH:mm:ss.sssZ
export type ISO8601Timestamp = `${number}-${number}-${number}T${number}:${number}:${number}.${number}Z`;

export type Timestamp = ISO8601Timestamp;
// Examples for documentation:
// const validTimestamp: ISO8601Timestamp = '2023-04-25T14:30:00.000Z';
// const validDate: DateString = '2023-04-25';
// const validTime: TimeString = '14:30:00'; 