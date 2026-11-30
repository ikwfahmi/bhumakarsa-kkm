import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SignInForm } from "@/components/dashboard/AuthForms";
export const metadata = { title: "Masuk · BHUMAKARSA" };
export default function SignInPage() { return <SignInForm configured={isSupabaseConfigured()} />; }
