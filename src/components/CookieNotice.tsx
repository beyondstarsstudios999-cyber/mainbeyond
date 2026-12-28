import { useEffect, useRef, useState } from "react";

const KEY = "bs_cookie_notice_seen";

const CSS = `
.bs-cookie{position:fixed;left:0;right:0;bottom:0;z-index:1000;display:flex;align-items:center;justify-content:space-between;gap:24px;
  padding:20px 24px calc(20px + env(safe-area-inset-bottom,0px));background:#F3EEE1;color:#1B2233;border-top:3px solid #E3A93C;
  box-shadow:0 -8px 30px rgba(14,26,48,.22);font-family:'Inter',system-ui,sans-serif;text-align:left;max-height:70vh;overflow:auto}
.bs-cookie h2{margin:0 0 6px;font-size:16px;font-weight:700;color:#0E1A30;font-family:inherit;letter-spacing:0}
.bs-cookie p{margin:0;font-size:14px;line-height:1.5}
.bs-cookie a{color:#152C52;font-weight:600;text-decoration:underline}
.bs-cookie button{flex:none;min-width:160px;padding:12px 24px;border:0;border-radius:2px;background:#E3A93C;color:#0E1A30;
  font:700 14px 'Inter',system-ui,sans-serif;cursor:pointer}
.bs-cookie button:hover{background:#F5CE72}
.bs-cookie a:focus-visible,.bs-cookie button:focus-visible{outline:3px solid #1C3B6E;outline-offset:2px}
body:has(.bs-cookie) .whatsapp-float{bottom:calc(var(--bs-cookie-h,0px) + 12px)}
@media(max-width:640px){.bs-cookie{flex-direction:column;align-items:stretch;gap:14px;padding-left:16px;padding-right:16px}}
`;

export function CookieNotice() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY)) return;
    } catch {}
    setOpen(true);
  }, []);

  // Keeps the WhatsApp button above the notice, whatever its height.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () =>
      document.documentElement.style.setProperty("--bs-cookie-h", `${el.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [open]);

  if (!open) return null;

  const accept = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setOpen(false);
  };

  return (
    <section ref={ref} className="bs-cookie" aria-label="Cookie notification">
      <style>{CSS}</style>
      <div>
        <h2>Cookie Notification</h2>
        <p>
          Please note that we use cookies to offer you a better user experience, and may use them to
          analyse site traffic and serve advertising. By continuing to use this website, you consent
          to the use of cookies in accordance with
          our <a href="/privacy">Privacy Policy</a>.
        </p>
      </div>
      <button type="button" onClick={accept}>
        Got it
      </button>
    </section>
  );
}
