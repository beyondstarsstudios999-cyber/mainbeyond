import { useCallback, useRef } from "react";
import { loadRecaptcha } from "@/lib/recaptcha";

const SITE_KEY = import.meta.env["VITE_RECAPTCHA_SITE_KEY"] as string | undefined;

// One "I'm not a robot" box per form.
// Put {box} just above the send buttons and call check() before sending.
export function useCaptcha() {
  const widgetId = useRef<number | null>(null);

  const mount = useCallback((el: HTMLDivElement | null) => {
    if (!el || !SITE_KEY) return;
    widgetId.current = null;
    loadRecaptcha().then(
      (g) => {
        if (!el.isConnected || el.childElementCount) return;
        widgetId.current = g.render(el, { sitekey: SITE_KEY });
      },
      () => {
        el.textContent = "The security check couldn’t load. Please refresh the page.";
      },
    );
  }, []);

  // Returns "" when it is safe to send, otherwise the message to show.
  const check = async (): Promise<string> => {
    if (!SITE_KEY) return "";
    const g = (window as any).grecaptcha;
    const id = widgetId.current;
    const token: string = id === null ? "" : g.getResponse(id);
    if (!token) return "Please tick “I’m not a robot” before sending.";
    try {
      const res = await fetch("/api/verify-recaptcha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      return res.ok ? "" : "The “I’m not a robot” check didn’t pass. Please tick it again.";
    } catch {
      return "We couldn’t check the box. Please check your connection and try again.";
    } finally {
      g.reset(id); // each tick can only be used once
    }
  };

  // For forms whose server verifies the token itself. null = the box isn't ticked yet.
  const take = (): string | null => {
    if (!SITE_KEY) return "";
    const id = widgetId.current;
    const token: string = id === null ? "" : (window as any).grecaptcha.getResponse(id);
    return token || null;
  };

  const reset = () => {
    if (widgetId.current !== null) (window as any).grecaptcha.reset(widgetId.current);
  };

  const box = SITE_KEY ? <div ref={mount} style={{ minHeight: 78, gridColumn: "1 / -1" }} /> : null;

  return { box, check, take, reset };
}
