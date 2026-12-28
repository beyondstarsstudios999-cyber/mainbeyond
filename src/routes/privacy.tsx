import { createFileRoute } from "@tanstack/react-router";
import { PrivacyContent } from "../components/PrivacyContent";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy Policy | BeyondStars Studios" }] }),
  component: PrivacyPage,
});

const page = { minHeight: "100vh", background: "#F3EEE1", color: "#1B2233", padding: "48px 20px 160px" };
const column = { maxWidth: 680, margin: "0 auto", lineHeight: 1.65 };
const link = { color: "#152C52", textDecoration: "underline" };

function PrivacyPage() {
  return (
    <main style={page}>
      <div style={column}>
        <a href="/" style={link}>Back to home</a>
        <PrivacyContent />
      </div>
    </main>
  );
}
