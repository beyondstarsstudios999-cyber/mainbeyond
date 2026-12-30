const FORMSPREE_URL = "https://formspree.io/f/myewrell";

export type Quote = {
  subject: string;
  name: string;
  phone: string;
  email: string;
  service?: string;
  option?: string;
  date?: string;
  message: string;
};

export type QuoteResult = { ok: true; confirmed: boolean; whatsapp: boolean } | { ok: false; captcha: boolean };

// Sends through our own server (Resend). If that can't send, Formspree is the backup so no lead is lost.
export async function sendQuote(quote: Quote, token: string): Promise<QuoteResult> {
  const post = (url: string, body: unknown) =>
    fetch(url, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

  try {
    let res: Response | null = null;
    try {
      res = await post("/api/quote", { ...quote, token });
    } catch {
      res = null;
    }
    if (res?.ok) {
      const data = (await res.json()) as { confirmed?: boolean; whatsapp?: boolean };
      return { ok: true, confirmed: !!data.confirmed, whatsapp: !!data.whatsapp };
    }
    if (res?.status === 403) return { ok: false, captcha: true };
    if (res?.status === 400) return { ok: false, captcha: false };

    // 502 means the server already checked the captcha (tokens work only once).
    if (res?.status !== 502 && token) {
      const check = await post("/api/verify-recaptcha", { token });
      if (check.status === 403) return { ok: false, captcha: true };
    }
    const { subject, ...fields } = quote;
    const backup = await post(FORMSPREE_URL, { _subject: `${subject}: ${quote.name}`, ...fields });
    return backup.ok ? { ok: true, confirmed: false, whatsapp: false } : { ok: false, captcha: false };
  } catch {
    return { ok: false, captcha: false };
  }
}
