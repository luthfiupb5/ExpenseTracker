import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Member {
  id: string;
  name: string;
  paid_amount: number;
  created_at: string;
  updated_at: string;
}

export interface Expense {
  id: string;
  total_amount: number;
  member_count: number;
  share_per_member: number;
  created_at: string;
}

export interface Settlement {
  id: string;
  from_member_id: string;
  to_member_id: string;
  amount: number;
  is_settled: boolean;
  created_at: string;
}
