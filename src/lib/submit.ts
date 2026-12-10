import type { InquiryInput } from "./validation";

// Sends form data to the Supabase Edge Function (task 8). The URL comes from VITE_SUBMIT_URL.
// Until it is set: in development the call is mocked; on the live site the forms say they aren't open yet,
// so no visitor is told a message was sent when it wasn't.

export type SubmitResult =
  | { ok: true }
  | { ok: false; reason: "not-configured" | "invalid" | "refused" | "network" | "server"; message?: string };

type Payload =
  ({ type: "inquiry" } & Omit<InquiryInput, "kind"> & { kind: string }) | { type: "waitlist"; email: string };

/** `website` is the honeypot: real people never see or fill it. */
export async function submitForm(
  payload: Payload,
  extra: { website: string; turnstileToken?: string },
): Promise<SubmitResult> {
  const url = import.meta.env.VITE_SUBMIT_URL as string | undefined;

  if (!url) {
    if (import.meta.env.DEV) {
      await new Promise((r) => setTimeout(r, 800));
      console.info("[mock submit]", payload);
      return { ok: true };
    }
    return { ok: false, reason: "not-configured" };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, ...extra }),
    });
    if (res.ok) return { ok: true };
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.status === 400) return { ok: false, reason: "invalid", message: body.error };
    // 403: spam check failed; 429: rate limited. The server explains which.
    if (res.status === 403 || res.status === 429) return { ok: false, reason: "refused", message: body.error };
    return { ok: false, reason: "server" };
  } catch {
    return { ok: false, reason: "network" };
  }
}

export function failureMessage(result: Extract<SubmitResult, { ok: false }>): string {
  switch (result.reason) {
    case "not-configured":
      return "This form opens very soon. Until then, please reach us through the team's LinkedIn profiles in the footer.";
    case "invalid":
      return result.message ?? "Something in the form needs fixing. Check the fields and try again.";
    case "refused":
      return result.message ?? "We couldn't send this. Reload the page and try again.";
    case "network":
      return "We couldn't reach the server. Check your connection and try again.";
    case "server":
      return "Something went wrong on our side. Please try again in a few minutes.";
  }
}
