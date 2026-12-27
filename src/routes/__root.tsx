import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { loadRecaptcha } from "../lib/recaptcha";


const SITE_KEY = import.meta.env["VITE_RECAPTCHA_SITE_KEY"] as string | undefined;
// The check shows on every address by default. To restrict it to certain domains only, set
// VITE_RECAPTCHA_HOSTS="beyondstars.co.za,www.beyondstars.co.za" in your hosting environment.
const GATE_HOSTS = (
  (import.meta.env["VITE_RECAPTCHA_HOSTS"] as string | undefined) ?? ""
)
  .split(",")
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean);
const STORAGE_KEY = "bs_captcha_ok";
const VALID_MS = 24 * 60 * 60 * 1000; // re-check after 24 hours
const LOAD_TIMEOUT_MS = 15000; // if reCAPTCHA has not appeared by then, let the visitor in

type Status = "checking" | "needed" | "ok";

function CaptchaGate({ children }: { children: ReactNode }) {
  // Server + first client render are identical ("checking", nothing covering the page),
  // so there is no hydration mismatch and no blank screen if JavaScript is slow.
  const [status, setStatus] = useState<Status>(SITE_KEY ? "checking" : "ok");
  const [error, setError] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);

  // 1. Is the gate enabled on this host, and has this visitor already passed recently?
  useEffect(() => {
    if (!SITE_KEY) return;
    if (GATE_HOSTS.length && !GATE_HOSTS.includes(window.location.hostname.toLowerCase())) {
      setStatus("ok");
      return;
    }
    try {
      const t = Number(localStorage.getItem(STORAGE_KEY));
      if (t && Date.now() - t < VALID_MS) {
        setStatus("ok");
        return;
      }
    } catch {}
    setStatus("needed");
  }, []);

  // 2. Load reCAPTCHA and render the checkbox when needed. Any technical failure lets the visitor in.
  useEffect(() => {
    if (status !== "needed" || !SITE_KEY) return;
    const w = window as any;
    let done = false;
    const failOpen = () => {
      if (!done) {
        done = true;
        setStatus("ok");
      }
    };
    const timer = window.setTimeout(() => {
      if (!w.grecaptcha?.render) failOpen();
    }, LOAD_TIMEOUT_MS);

    const render = () => {
      window.clearTimeout(timer);
      if (!boxRef.current || boxRef.current.childElementCount) return;
      try {
        w.grecaptcha.render(boxRef.current, {
          sitekey: SITE_KEY,
          callback: async (token: string) => {
            setError("");
            try {
              const r = await fetch("/api/verify-recaptcha", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token }),
                signal: AbortSignal.timeout(6000), // don't keep visitors waiting on a slow server
              });
              // 403 = Google rejected the token. Anything else (including a server that is
              // missing its secret key) must not lock people out of the site.
              if (r.status === 403) {
                setError("Verification failed. Please try again.");
                w.grecaptcha.reset();
                return;
              }
            } catch {}
            try {
              localStorage.setItem(STORAGE_KEY, String(Date.now()));
            } catch {}
            failOpen();
          },
          "expired-callback": () => w.grecaptcha.reset(),
          "error-callback": () =>
            setError("The security check had a problem. Please refresh the page and try again."),
        });
      } catch {
        failOpen();
      }
    };

    if (w.grecaptcha?.render) {
      render();
    } else {
      // Use the same loader as the booking page so they don't overwrite each other.
      loadRecaptcha().then(render, failOpen);
    }

    return () => {
      done = true;
      window.clearTimeout(timer);
    };
  }, [status]);

  // Lock scrolling only while the check is actually on screen.
  useEffect(() => {
    document.body.style.overflow = status === "needed" ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [status]);

  return (
    <>
      {children}
      {status === "needed" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Verify you are human"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000000, // must stay below Google's picture challenge (2000000000)
            background: "#0b0b12",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div style={{ textAlign: "center", maxWidth: 360 }}>
            <img
              src="/assets/beyondstars-logo-gold-2026-oct09.svg"
              alt="BeyondStars Studios"
              style={{ height: 64, margin: "0 auto 20px" }}
            />
            <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>
              Quick check before you enter
            </h1>
            <p style={{ fontSize: 14, opacity: 0.75, marginBottom: 20 }}>
              Please confirm you’re human to continue to BeyondStars Studios.
            </p>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div ref={boxRef} />
            </div>
            {error && <p style={{ color: "#ff8a8a", fontSize: 13, marginTop: 12 }}>{error}</p>}
          </div>
        </div>
      )}
    </>
  );
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  const normalizedError = error instanceof Error ? error : new Error(String(error));
  console.error(normalizedError);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(normalizedError, { boundary: "tanstack_root_error_component" });
  }, [normalizedError]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "BeyondStars Studios" },
      {
        name: "description",
        content:
          "BeyondStars Studios — graphic design, photography, videography and wedding packages with clear 2026 rates in ZAR.",
      },
      { property: "og:title", content: "BeyondStars Studios" },
      {
        property: "og:description",
        content:
          "Design, print, photography, film and wedding rates — priced plainly for the 2026 season.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon-32-2026-oct11.png", type: "image/png", sizes: "32x32" },
      { rel: "icon", href: "/favicon-2026-oct11.png", type: "image/png", sizes: "64x64" },
      { rel: "icon", href: "/android-icon-2026-oct11.png", type: "image/png", sizes: "192x192" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon-2026-oct11.png", sizes: "180x180" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Google Tag Manager */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-NKW5W625');`,
          }}
        />
        <HeadContent />
      </head>
      <body>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NKW5W625"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

// Common Ninja cookie banner. The script is added after React has mounted, so the
// widget can fill its <div> without causing a hydration mismatch.
const COOKIE_SDK = "https://cdn.commoninja.com/sdk/latest/commonninja.js";

function CookieBanner() {
  useEffect(() => {
    if (document.querySelector(`script[src="${COOKIE_SDK}"]`)) return;
    const script = document.createElement("script");
    script.src = COOKIE_SDK;
    script.defer = true;
    document.body.appendChild(script);
  }, []);

  return <div className="commonninja_component pid-8bdca4d0-85d9-4637-b4f8-2bf170c9ac6c" />;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <CaptchaGate>
        <Outlet />
      </CaptchaGate>
      <CookieBanner />
    </QueryClientProvider>
  );
}
