import { createServerSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { mediaPathSchema } from '@/lib/validation';
export async function GET(_request: Request, context: {params: Promise<{path: string[]}>}) {
  const {path} = await context.params;
  const parsed = mediaPathSchema.safeParse(path.join('/'));
  if (!parsed.success) return new Response('Jalur media tidak valid.',{status:400,headers:{'Cache-Control':'private, no-store'}});
  if (!isSupabaseConfigured()) return new Response('Penyimpanan belum dikonfigurasi.',{status:503,headers:{'Cache-Control':'private, no-store'}});
  try {
    const client = await createServerSupabase();
    const {data,error} = await client.storage.from('media').download(parsed.data);
    if (error) {
      const code = 'statusCode' in error ? Number(error.statusCode) : 500;
      return new Response(code===404 || code===403 || code===400 ? 'Media tidak ditemukan atau tidak dapat diakses.' : 'Layanan penyimpanan gagal.',{status:code===404 || code===403 || code===400 ? 404 : 502,headers:{'Cache-Control':'private, no-store'}});
    }
    const pdf = parsed.data.endsWith('.pdf');
    return new Response(data,{headers:{
      'Content-Type':pdf ? 'application/pdf' : 'image/webp',
      'Content-Disposition':`${pdf?'attachment':'inline'}; filename="${path[1]}"`,
      'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'none'; sandbox",'Referrer-Policy':'no-referrer',
    }});
  } catch { return new Response('Layanan penyimpanan gagal.',{status:502,headers:{'Cache-Control':'private, no-store'}}); }
}
