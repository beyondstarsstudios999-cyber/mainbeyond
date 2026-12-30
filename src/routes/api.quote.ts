import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { notifyWhatsApp } from "../lib/whatsapp-notify";

// Quote requests and contact messages: emails the studio, then confirms receipt to the sender.
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
// single-line fields: no line breaks (they end up in email subjects)
const line = (v: unknown, max: number) => str(v, max).replace(/[\r\n]+/g, " ");

async function sendResend(apiKey: string, payload: Record<string, unknown>): Promise<boolean> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) console.error("Resend rejected the email:", res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error("Resend request failed:", error);
    return false;
  }
}

export const Route = createFileRoute("/api/quote")({
  server: {
    handlers: {
      POST: async ({ request }: { request: Request }) => {
        const env = process.env;
        const apiKey = env["RESEND_API_KEY"];
        if (!apiKey) return json({ ok: false, code: "not_configured" }, 503);

        let body: Record<string, unknown>;
        try {
          const raw = await request.text();
          if (raw.length > 20000) return json({ ok: false }, 413);
          body = JSON.parse(raw) as Record<string, unknown>;
          if (!body || typeof body !== "object") return json({ ok: false }, 400);
        } catch {
          return json({ ok: false }, 400);
        }

        const name = line(body["name"], 100);
        const phone = line(body["phone"], 30);
        const email = line(body["email"], 200);
        const subject = line(body["subject"], 120) || "Website enquiry";
        const service = line(body["service"], 120);
        const option = line(body["option"], 120);
        const date = line(body["date"], 40);
        const message = str(body["message"], 3000);
        const validEmail = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email);

        if (!name || (email && !validEmail) || (!email && phone.replace(/\D/g, "").length < 9)) {
          return json({ ok: false, code: "invalid" }, 400);
        }

        const secret = env["RECAPTCHA_SECRET_KEY"];
        if (secret) {
          const token = str(body["token"], 4096);
          if (!token) return json({ ok: false, code: "captcha" }, 403);
          try {
            const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
              method: "POST",
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: new URLSearchParams({ secret, response: token }),
            });
            const result = (await res.json()) as { success?: boolean };
            if (!result.success) return json({ ok: false, code: "captcha" }, 403);
          } catch {
            return json({ ok: false, code: "captcha" }, 403);
          }
        }

        const from = env["BOOKING_FROM_EMAIL"] || "BeyondStars Studios <hilton@beyondstars.co.za>";
        const notify = env["BOOKING_NOTIFY_EMAIL"] || "hilton@beyondstars.co.za";

        const rows = [
          ["Name", name],
          ["Phone / WhatsApp", phone],
          ["Email", email],
          ["Service / topic", service],
          ["Option", option],
          ["Date / deadline", date],
          ["Details", message],
        ].filter(([, v]) => v) as Array<[string, string]>;

        const ownerOk = await sendResend(apiKey, {
          from,
          to: [notify],
          ...(email ? { reply_to: email } : {}),
          subject: `${subject}: ${name}`,
          text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
          html: `<table style="border-collapse:collapse;font-family:Arial,sans-serif">${rows
            .map(
              ([k, v]) =>
                `<tr><td style="padding:6px 12px;font-weight:bold;vertical-align:top">${esc(k)}</td><td style="padding:6px 12px;white-space:pre-wrap">${esc(v)}</td></tr>`,
            )
            .join("")}</table>`,
        });
        const whatsapp = await notifyWhatsApp(
          name,
          [phone, email].filter(Boolean).join(" / "),
          [service, option].filter(Boolean).join(" - "),
          [date, message].filter(Boolean).join(" - "),
        );
        if (!ownerOk) return json({ ok: false, code: "send_failed" }, 502);

        // The confirmation deliberately repeats none of the free text, so the form can't be used to spam others.
        let confirmed = false;
        if (email) {
          const about = service ? ` about ${service}` : "";
          const text = `Hi ${name},\n\nThank you for contacting BeyondStars Studios. We've received your request${about} and will get back to you soon.\n\nBeyondStars Studios\n067 233 8490\n${notify}\nwww.beyondstars.co.za`;
          confirmed = await sendResend(apiKey, {
            from,
            to: [email],
            reply_to: notify,
            subject: "We’ve received your request | BeyondStars Studios",
            text,
            html: `<div style="font-family:Arial,sans-serif;line-height:1.6;white-space:pre-wrap">${esc(text)}</div>`,
          });
        }

        return json({ ok: true, confirmed, whatsapp });
      },
      GET: async () => json({ error: "Method not allowed" }, 405),
    },
  },
});
