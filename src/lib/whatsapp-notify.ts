// Server only. Sends the studio an automatic WhatsApp alert through Meta's WhatsApp Cloud API.
// Stays off (returns false) until WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID are set.
// Template body needs four variables: {{1}} name, {{2}} contact, {{3}} service, {{4}} details.
export async function notifyWhatsApp(name: string, contact: string, service: string, details: string): Promise<boolean> {
  const token = process.env["WHATSAPP_TOKEN"];
  const phoneId = process.env["WHATSAPP_PHONE_NUMBER_ID"];
  if (!token || !phoneId) return false;

  // Template variables may not be empty or contain line breaks, tabs or long runs of spaces.
  const clean = (v: string) => v.replace(/\s+/g, " ").trim().slice(0, 200) || "Not provided";

  try {
    const res = await fetch(`https://graph.facebook.com/${process.env["WHATSAPP_API_VERSION"] || "v23.0"}/${phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: process.env["WHATSAPP_NOTIFY_NUMBER"] || "27672338490",
        type: "template",
        template: {
          name: process.env["WHATSAPP_TEMPLATE"] || "new_quote_request",
          language: { code: process.env["WHATSAPP_TEMPLATE_LANG"] || "en" },
          components: [
            { type: "body", parameters: [name, contact, service, details].map((v) => ({ type: "text", text: clean(v) })) },
          ],
        },
      }),
    });
    if (!res.ok) console.error("WhatsApp rejected the message:", res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error("WhatsApp request failed:", error);
    return false;
  }
}
