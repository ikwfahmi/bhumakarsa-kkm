import { isSupabaseConfigured } from "@/lib/supabase/env";
import { PasswordForm } from "@/components/dashboard/AuthForms";
export const metadata = { title: "Atur kata sandi · BHUMAKARSA", robots: { index: false, follow: false } };
export default function PasswordPage() { return <PasswordForm configured={isSupabaseConfigured()} />; }
