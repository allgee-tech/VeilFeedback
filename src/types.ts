import { Timestamp } from 'firebase/firestore';

export interface Feedback {
  id: string;
  content: string;
  authorId: string;
  status: 'pending' | 'responded';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Response {
  id: string;
  content: string;
  adminId: string;
  adminEmail: string;
  createdAt: Timestamp;
}

export const ADMIN_EMAIL = 'ydei@palm.edu.gh';
