import { createClient } from '@supabase/supabase-js';

// REPLACE WITH YOUR VALUES from Supabase dashboard
const supabaseUrl = 'https://kwtlkcfoyzxhnjicocpe.supabase.co';
const supabaseAnonKey = 'sb_publishable_NUTJA6H-3KQ7Ji0d83CL1g_aE4fvuQ5';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);



