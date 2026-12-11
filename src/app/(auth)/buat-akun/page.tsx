import { isAccountRequestConfigured } from "@/lib/supabase/env";
import { AccountRequestForm } from "@/components/dashboard/AuthForms";

export const metadata = { title: "Ajukan akun · BHUMAKARSA", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function AccountRequestPage() {
  return <AccountRequestForm configured={isAccountRequestConfigured()} />;
}
