import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { supabaseEnvironment } from './env';
export async function createServerSupabase() {
  const {url,key} = supabaseEnvironment();
  const jar = await cookies();
  return createServerClient(url,key, {cookies: {
    getAll: () => jar.getAll(),
    setAll(values) {
      try { for (const {name,value,options} of values) jar.set(name,value,options); }
      catch { /* Server components cannot write cookies; proxy refreshes sessions. */ }
    },
  }});
}
export function createPublicSupabase() {
  const {url,key} = supabaseEnvironment();
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
}
