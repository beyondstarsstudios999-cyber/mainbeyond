const heading = { fontSize: 20, fontWeight: 700, color: "#0E1A30", margin: "28px 0 8px" };
const link = { color: "#152C52", textDecoration: "underline" };

// Used by the /privacy page and by the small window on the cookie notice.
export function PrivacyContent() {
  return (
    <>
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
          If you choose Decline on the cookie notice, we do not load Google Tag Manager in that
          browser. Items needed for security, such as Google reCAPTCHA, are still used.
          You can clear or block cookies in your browser settings. Under South Africa’s Protection of
          Personal Information Act (POPIA), you may ask to see, correct or delete your personal
          information, or complain to the Information Regulator.
        </p>

        <h2 style={heading}>Contact us</h2>
        <p>
          Email <a href="mailto:hilton@beyondstars.co.za" style={link}>hilton@beyondstars.co.za</a>.
        </p>
    </>
  );
}
