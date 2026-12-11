import { Navigation } from "./navigation";
import { PublicExperience } from "./public-experience";
import { SiteFooter } from "./site-footer";
import type { Member, SiteSettings } from "@/lib/types";
export function PublicShell({ children, settings, member }: { children: React.ReactNode; settings: SiteSettings; member: Member | null }) {
  return <PublicExperience>
    <a className="skip-link" href="#main">Langsung ke isi</a>
    <Navigation member={member} />
    <main id="main" tabIndex={-1}>{children}</main>
    <SiteFooter settings={settings} />
  </PublicExperience>;
}
