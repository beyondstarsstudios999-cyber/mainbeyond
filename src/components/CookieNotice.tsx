import { useEffect, useRef, useState } from "react";
import { PrivacyContent } from "./PrivacyContent";

const KEY = "bs_cookie_notice_seen";

// Your cookie icon, recoloured to the site gold.
const ICON =
  "data:image/webp;base64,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";

const CSS = `
.bs-cookie-icon{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:999;width:56px;height:56px;padding:0;border:0;
  border-radius:50%;background:none;cursor:pointer;filter:drop-shadow(0 4px 10px rgba(14,26,48,.35))}
.bs-cookie-icon img{display:block;width:100%;height:100%}
.bs-cookie-icon.is-shaking img{animation:bs-shake .5s ease-in-out}
.bs-cookie-icon:focus-visible{outline:3px solid #E3A93C;outline-offset:3px}
body:has(.bs-cookie) .bs-cookie-icon{bottom:calc(var(--bs-cookie-h,0px) + 12px)}
@keyframes bs-shake{0%,100%{transform:none}15%,45%,75%{transform:translateX(-5px) rotate(-12deg)}30%,60%,90%{transform:translateX(5px) rotate(12deg)}}
@media(prefers-reduced-motion:reduce){.bs-cookie-icon.is-shaking img{animation:none}}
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
  const [shaking, setShaking] = useState(false);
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

  // Shake first, then show the details.
  const pressIcon = () => {
    if (shaking) return;
    setShaking(true);
    navigator.vibrate?.(200); // phones that support it also buzz
    window.setTimeout(() => {
      setShaking(false);
      setOpen((shown) => !shown);
    }, 500);
  };

  const choose = (value: "1" | "declined") => {
    let declinedBefore = false;
    try {
      declinedBefore = localStorage.getItem(KEY) === "declined";
      localStorage.setItem(KEY, value);
    } catch {}
    setOpen(false);
    if (value === "1") {
      // Tag Manager was skipped on this page, so reload to start it.
      if (declinedBefore) location.reload();
      return;
    }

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
    <>
      <style>{CSS}</style>
      <button
        type="button"
        className={shaking ? "bs-cookie-icon is-shaking" : "bs-cookie-icon"}
        aria-label="Cookie settings"
        title="Cookie settings"
        onClick={pressIcon}
      >
        <img src={ICON} alt="" width={56} height={56} />
      </button>
      {open && (
      <section ref={ref} className="bs-cookie" aria-label="Cookie notification">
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
      )}
    </>
  );
}
