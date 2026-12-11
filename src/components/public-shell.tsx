import { Navigation } from "./navigation";
import { PublicExperience } from "./public-experience";
import { SiteFooter } from "./site-footer";
import type { SiteSettings } from "@/lib/types";
export function PublicShell({ children, settings }: { children: React.ReactNode; settings: SiteSettings }) {
  return <PublicExperience>
    <a className="skip-link" href="#main">Langsung ke isi</a>
    <Navigation />
    <main id="main" tabIndex={-1}>{children}</main>
    <SiteFooter settings={settings} />
  </PublicExperience>;
}
