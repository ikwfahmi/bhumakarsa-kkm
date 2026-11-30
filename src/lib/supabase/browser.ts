'use client';
import { createBrowserClient } from '@supabase/ssr';
import { supabaseEnvironment } from './env';
export function createBrowserSupabase() {
  const {url,key} = supabaseEnvironment();
  return createBrowserClient(url,key);
}
