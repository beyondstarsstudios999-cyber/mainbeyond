import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy Policy | BeyondStars Studios" }] }),
  component: PrivacyPage,
});

const page = { minHeight: "100vh", background: "#F3EEE1", color: "#1B2233", padding: "48px 20px 160px" };
const column = { maxWidth: 680, margin: "0 auto", lineHeight: 1.65 };
const heading = { fontSize: 20, fontWeight: 700, color: "#0E1A30", margin: "28px 0 8px" };
const link = { color: "#152C52", textDecoration: "underline" };

function PrivacyPage() {
  return (
    <main style={page}>
      <div style={column}>
        <a href="/" style={link}>Back to home</a>
        <h1 style={{ ...heading, fontSize: 32 }}>Privacy Policy</h1>
        <p>This policy explains what information BeyondStars Studios handles on this website.</p>

        <h2 style={heading}>Information you send us</h2>
        <p>
          When you use a request form, email us or message us on WhatsApp, we receive the details you
          provide, and use them to reply and to prepare your quotation or booking. Website forms are
          delivered through Formspree, and booking emails may be sent through Resend. WhatsApp messages are handled by WhatsApp.
        </p>

        <h2 style={heading}>Cookies and browser storage</h2>
        <p>
          Your browser stores small items so the site remembers that you passed the human check or
          closed a notice. Google reCAPTCHA, which protects the site from bots, may set cookies and
          collect device information. We also load fonts from Google. We use Google Tag Manager, which
          can load tools that set cookies to measure site traffic or support advertising.
        </p>

        <h2 style={heading}>Your choices</h2>
        <p>
          You can clear or block cookies in your browser settings. Under South Africa’s Protection of
          Personal Information Act (POPIA), you may ask to see, correct or delete your personal
          information, or complain to the Information Regulator.
        </p>

        <h2 style={heading}>Contact us</h2>
        <p>
          Email <a href="mailto:hilton@beyondstars.co.za" style={link}>hilton@beyondstars.co.za</a>.
        </p>
      </div>
    </main>
  );
}
