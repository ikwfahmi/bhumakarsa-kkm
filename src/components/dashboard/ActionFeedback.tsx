import type { ActionResult } from "@/lib/types";

export function ActionFeedback({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  return <p className={`dash-feedback ${result.ok ? "is-success" : "is-error"}`} role={result.ok ? "status" : "alert"}>{result.message}</p>;
}

export function actionFailure(error: unknown): ActionResult {
  return { ok: false, message: error instanceof Error ? error.message : "Terjadi kendala. Silakan coba lagi." };
}
