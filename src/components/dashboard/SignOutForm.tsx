"use client";
import { useActionState } from "react";
import { LogOut } from "lucide-react";
import { signOutAction } from "@/app/actions";
import type { ActionResult } from "@/lib/types";
import { ActionFeedback } from "./ActionFeedback";

export function SignOutForm() {
  const [result, action, pending] = useActionState<ActionResult | null>(async () => signOutAction(), null);
  return <form action={action}><button className="dash-icon-button" aria-label="Keluar dari akun" disabled={pending}><LogOut size={19} /></button><ActionFeedback result={result} /></form>;
}
