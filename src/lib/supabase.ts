import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Supabase credentials are not set!');
  console.error('Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file');
  console.error('See ENV_SETUP_GUIDE.txt for instructions');
}

// Create client with fallback values to prevent crashes
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co', 
  supabaseAnonKey || 'placeholder-key'
);

// Database types
export interface Student {
  admission_no: string;
  first_name: string;
  full_name: string;
  school: string;
  stream: string;
  sex: string;
  age?: number;
  total_score: number;
}

export interface Subject {
  id?: number;
  admission_no: string;
  subject: string;
  score: number;
}

