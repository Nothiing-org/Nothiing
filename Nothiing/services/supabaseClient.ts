
import { createClient } from 'https://esm.sh/@supabase/supabase-js@^2.45.4';

/**
 * PRODUCTION BACKEND CONFIGURATION
 * Replace these with your NEW Supabase Project credentials.
 */

const SUPABASE_URL = 'https://yzspdybbbifznvqwoyjp.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6c3BkeWJiYmlmem52cXdveWpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NzM3ODQsImV4cCI6MjA4MTU0OTc4NH0.oQIcMCaDgyVepHhgojf9t3mLDAQz-4ic3mygvDPAVyQ';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const isSupabaseConfigured = () => {
  return !!SUPABASE_URL && !!SUPABASE_ANON_KEY && !SUPABASE_URL.includes('your-project');
};
