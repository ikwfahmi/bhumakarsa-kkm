import { Navigation } from "./navigation";
import { PublicExperience } from "./public-experience";
import { SiteFooter } from "./site-footer";
import { SessionGuard } from "./dashboard/session-guard";
import type { Member, SiteSettings } from "@/lib/types";
export function PublicShell({ children, settings, member }: { children: React.ReactNode; settings: SiteSettings; member: Member | null }) {
  return <PublicExperience>
    {member && <SessionGuard member={member} />}
    <a className="skip-link" href="#main">Langsung ke isi</a>
    <Navigation member={member} settings={settings} />
    <main id="main" tabIndex={-1}>{children}</main>
    <SiteFooter settings={settings} />
  </PublicExperience>;
}
