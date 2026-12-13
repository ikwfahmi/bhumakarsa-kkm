import { readMemberSession } from '@/lib/data';
import { idSchema } from '@/lib/validation';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createServerSupabase } from '@/lib/supabase/server';

function response(status: number) {
  return new Response(null, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(request: Request) {
  // A cross-site form cannot set this header. Never treat a page load as activity.
  const activity = request.headers.get('x-session-activity');
  if (activity !== 'check' && !idSchema.safeParse(activity).success) return response(400);
  if (!isSupabaseConfigured()) return response(401);

  const client = await createServerSupabase();
  const session = await readMemberSession(client, activity === 'check' ? undefined : activity!);
  if (session === 'expired') await client.auth.signOut({ scope: 'local' });
  if (!session || session === 'expired') return response(401);

  return Response.json({ id: session.id, remainingMs: session.remainingMs }, {
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
