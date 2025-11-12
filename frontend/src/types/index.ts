import { Timestamp } from "./timestamp";

// User related interfaces
export interface User {
  id: string;
  name: string;
  email: string;
  role?: 'admin' | 'developer';
  createdAt?: Timestamp;
}

// Authentication related interfaces
export interface AuthState {
  user: User | null;
  isLoggedIn: boolean;
  token?: string;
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
