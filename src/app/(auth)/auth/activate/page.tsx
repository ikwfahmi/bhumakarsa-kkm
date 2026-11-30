import { isSupabaseConfigured } from "@/lib/supabase/env";
import { ActivationForm } from "@/components/dashboard/AuthForms";
export const metadata = { title: "Aktivasi akun · BHUMAKARSA", robots: { index: false, follow: false } };
export default async function ActivationPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) { const params = await searchParams; return <ActivationForm configured={isSupabaseConfigured()} tokenHash={typeof params.token_hash === "string" ? params.token_hash : ""} type={typeof params.type === "string" ? params.type : ""} />; }
