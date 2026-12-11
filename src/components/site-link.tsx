"use client";

import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";
import { createPortal } from "react-dom";

function NavigationFeedback() {
  const { pending } = useLinkStatus();
  if (!pending) return null;

  // Keep feedback visible when a mobile menu closes or a link scrolls offscreen.
  return createPortal(<div className="navigation-notice" role="status">Membuka halaman…</div>, document.body);
}

export function SiteLink({ children, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props}>{children}<NavigationFeedback /></Link>;
}
