import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCurrentMember } from "@/lib/data";
import { SignInForm } from "@/components/dashboard/AuthForms";
import { redirect } from "next/navigation";
export const metadata = { title: "Masuk · BHUMAKARSA" };
export default async function SignInPage({ searchParams }: { searchParams: Promise<{ sesi?: string }> }) {
  if (await getCurrentMember()) redirect("/dashboard");
  const params = await searchParams;
  return <SignInForm configured={isSupabaseConfigured()} sessionExpired={params.sesi === "berakhir"} />;
}
