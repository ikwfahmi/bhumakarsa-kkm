import { getSiteSettings } from "@/lib/data";
import { PublicShell } from "@/components/public-shell";
export default async function Layout({ children }: { children: React.ReactNode }) {
  return <PublicShell settings={await getSiteSettings()}>{children}</PublicShell>;
}
