import { createClient } from '@supabase/supabase-js';

// These will need to be set in environment variables
export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase environment variables are not set. Database features will not work.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export type Ministry = {
  id: string;
  name: string;
  type: 'ministry' | 'church';
  description: string;
  meeting_time: string;
  meeting_location: string;
  website?: string;
  instagram?: string;
  contact_email?: string;
  contact_person?: string;
  campus_groups?: string[];
  approved: boolean;
  created_at: string;
  updated_at: string;
};

export type Event = {
  id: string;
  title: string;
  ministry: string;
  ministry_id?: string;
  date: string;
  end_date?: string;
  time: string;
  end_time?: string;
  location: string;
  description: string;
  website?: string;
  is_recurring: boolean;
  recurrence_pattern?: 'weekly' | 'biweekly' | 'monthly';
  created_at: string;
  updated_at: string;
};

export type Resource = {
  id: string;
  category: string;
  title: string;
  description?: string;
  content?: string;
  url?: string;
  order_index: number;
  created_at: string;
  updated_at: string;
};

export type AmbassadorApplication = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  ministry: string;
  involvement: string;
  motivation: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
};

export type ContactSubmission = {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  type: 'general' | 'parent' | 'resource_suggestion';
  status: 'unread' | 'read' | 'responded';
  created_at: string;
};

export type FreeBibleRequest = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  notes?: string;
  status: 'pending' | 'fulfilled';
  created_at: string;
};

export type BibleInventory = {
  id: string;
  total_count: number;
  available_count: number;
  last_updated: string;
  updated_by: string;
};
