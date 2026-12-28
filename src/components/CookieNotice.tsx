import { useEffect, useRef, useState } from "react";
import { PrivacyContent } from "./PrivacyContent";

const KEY = "bs_cookie_notice_seen";

const CSS = `
.bs-cookie{position:fixed;left:0;right:0;bottom:0;z-index:1000;display:flex;align-items:center;justify-content:space-between;gap:24px;
  padding:20px 24px calc(20px + env(safe-area-inset-bottom,0px));background:#F3EEE1;color:#1B2233;border-top:3px solid #E3A93C;
  box-shadow:0 -8px 30px rgba(14,26,48,.22);font-family:'Inter',system-ui,sans-serif;text-align:left;max-height:70vh;overflow:auto}
.bs-cookie h2{margin:0 0 6px;font-size:16px;font-weight:700;color:#0E1A30;font-family:inherit;letter-spacing:0}
.bs-cookie p{margin:0;font-size:14px;line-height:1.5}
.bs-cookie a{color:#152C52;font-weight:600;text-decoration:underline}
.bs-cookie-actions{display:flex;flex:none;gap:12px}
.bs-cookie button{min-width:140px;padding:12px 24px;border:0;border-radius:2px;background:#E3A93C;color:#0E1A30;
  font:700 14px 'Inter',system-ui,sans-serif;cursor:pointer}
.bs-cookie button:hover{background:#F5CE72}
.bs-cookie button.bs-decline{background:transparent;border:2px solid #0E1A30;padding:10px 22px}
.bs-cookie button.bs-decline:hover{background:#E9E0C9}
.bs-cookie a:focus-visible,.bs-cookie button:focus-visible{outline:3px solid #1C3B6E;outline-offset:2px}
body:has(.bs-cookie) .whatsapp-float{bottom:calc(var(--bs-cookie-h,0px) + 12px)}
.bs-policy{width:min(520px,calc(100vw - 32px));max-height:min(560px,80vh);margin:auto;padding:0;border:0;border-top:3px solid #E3A93C;
  border-radius:6px;background:#F3EEE1;color:#1B2233;box-shadow:0 20px 60px rgba(14,26,48,.4);overflow:auto;overscroll-behavior:contain}
.bs-policy::backdrop{background:rgba(14,26,48,.55)}
.bs-policy-top{position:sticky;top:0;display:flex;justify-content:flex-end;padding:10px 12px;background:#F3EEE1}
.bs-cookie .bs-policy-top button{min-width:0;padding:8px 16px}
.bs-policy-body{padding:0 24px 24px;font-size:14px;line-height:1.6}
.bs-policy-body h1{margin:0 0 10px!important;font-size:22px!important;font-family:inherit;letter-spacing:0}
.bs-policy-body h2{margin:18px 0 6px!important;font-size:15px!important}
.bs-policy-body p{font-size:14px}
@media(max-width:640px){.bs-cookie{flex-direction:column;align-items:stretch;gap:14px;padding-left:16px;padding-right:16px}.bs-cookie button{flex:1;min-width:0}}
`;

export function CookieNotice() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const policyRef = useRef<HTMLDialogElement>(null);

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

  const choose = (value: "1" | "declined") => {
    try {
      localStorage.setItem(KEY, value);
    } catch {}
    setOpen(false);
    if (value === "1") return;

    // Remove analytics and ad cookies already set, then reload without Tag Manager.
    const host = location.hostname.replace(/^www\./, "");
    for (const pair of document.cookie.split(";")) {
      const name = pair.split("=")[0]?.trim() ?? "";
      if (!/^(_ga|_gid|_gat|_gcl|_fbp)/.test(name)) continue;
      const expired = `${name}=; path=/; max-age=0`;
      document.cookie = expired;
      document.cookie = `${expired}; domain=.${host}`;
    }
    location.reload();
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
          our <a
            href="/privacy"
            onClick={(e) => {
              // Ctrl, Cmd or Shift click still opens the full page.
              if (e.ctrlKey || e.metaKey || e.shiftKey) return;
              e.preventDefault();
              policyRef.current?.showModal();
            }}
          >
            Privacy Policy
          </a>.
        </p>
      </div>
      <div className="bs-cookie-actions">
        <button type="button" className="bs-decline" onClick={() => choose("declined")}>
          Decline
        </button>
        <button type="button" onClick={() => choose("1")}>
          Got it
        </button>
      </div>
      <dialog
        ref={policyRef}
        className="bs-policy"
        aria-label="Privacy Policy"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="bs-policy-top">
          <button type="button" onClick={() => policyRef.current?.close()}>
            Close
          </button>
        </div>
        <div className="bs-policy-body">
          <PrivacyContent />
        </div>
      </dialog>
    </section>
  );
}
