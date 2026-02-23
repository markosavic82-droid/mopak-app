import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Tenant ID for Sweet Collina
export const TENANT_ID = '80ad41ad-769b-4c2c-b7e5-7547b244bae5';
