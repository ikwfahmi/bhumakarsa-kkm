import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { supabaseEnvironment } from './env';
export function createAdminSupabase() {
  const {url} = supabaseEnvironment();
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error('Kunci server Supabase belum dikonfigurasi.');
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
}
