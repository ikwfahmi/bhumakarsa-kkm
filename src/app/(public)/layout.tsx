import { getCurrentMember, getSiteSettings } from "@/lib/data";
import { PublicShell } from "@/components/public-shell";
export default async function Layout({ children }: { children: React.ReactNode }) {
  const [settings, member] = await Promise.all([getSiteSettings(), getCurrentMember()]);
  return <PublicShell settings={settings} member={member}>{children}</PublicShell>;
}
