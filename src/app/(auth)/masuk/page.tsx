import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCurrentMember } from "@/lib/data";
import { SignInForm } from "@/components/dashboard/AuthForms";
import { redirect } from "next/navigation";
export const metadata = { title: "Masuk · BHUMAKARSA" };
export default async function SignInPage() {
  if (await getCurrentMember()) redirect("/dashboard");
  return <SignInForm configured={isSupabaseConfigured()} />;
}
