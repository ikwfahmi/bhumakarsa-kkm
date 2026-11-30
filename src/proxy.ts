import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isSupabaseConfigured, supabaseEnvironment } from '@/lib/supabase/env';
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({request});
  if (!isSupabaseConfigured()) return response;
  const {url,key} = supabaseEnvironment();
  const client = createServerClient(url,key,{cookies:{
    getAll: () => request.cookies.getAll(),
    setAll(values) {
      for (const {name,value} of values) request.cookies.set(name,value);
      response = NextResponse.next({request});
      for (const {name,value,options} of values) response.cookies.set(name,value,options);
    },
  }});
  await client.auth.getUser();
  return response;
}
export const config = {matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)']};
