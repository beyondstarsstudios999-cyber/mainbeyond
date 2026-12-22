/* Checks reCAPTCHA, then emails the enquiry. Keys live in Vercel > Settings > Environment Variables */
const env = process.env;
const SITE = env.RECAPTCHA_SITE_KEY || env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
const SECRET = env.RECAPTCHA_SECRET_KEY || env.RECAPTCHA_SECRET;
const HOSTS = ['coverking.co.za', 'www.coverking.co.za'];
const ready = () => Boolean(SITE && SECRET && env.RESEND_API_KEY);
const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function GET() {
  return reply(200, { ready: ready(), siteKey: SITE || '' });
}

export async function POST(request) {
  if (!ready()) return reply(503, { error: 'not configured' });
  let fd;
  try { fd = await request.formData(); } catch { return reply(400, { error: 'bad request' }); }
  const get = (k, max = 200) => String(fd.get(k) || '').trim().slice(0, max);

  if (get('website')) return reply(200, { ok: true }); // spam trap
  const token = get('g-recaptcha-response', 4000);
  if (!token) return reply(400, { error: 'captcha missing' });
  const check = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: SECRET, response: token })
  }).then(r => r.json());
  if (!check.success || !HOSTS.includes(check.hostname)) {
    console.error('reCAPTCHA failed', check);
    return reply(400, { error: 'captcha failed' });
  }

  const name = get('name'), phone = get('phone'), email = get('email'), details = get('details', 5000);
  if (!name || !phone) return reply(400, { error: 'name and phone required' });
  const photos = fd.getAll('photos').filter(p => typeof p !== 'string').slice(0, 8);
  const attachments = await Promise.all(photos.map(async p => ({
    filename: p.name, content: Buffer.from(await p.arrayBuffer()).toString('base64')
  })));

  const sent = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.MAIL_FROM || 'Cover King Website <website@coverking.co.za>',
      to: env.MAIL_TO || 'bow@coverking.co.za',
      reply_to: /^\S+@\S+\.\S+$/.test(email) ? email : undefined,
      subject: get('subject') || 'Website enquiry',
      text: `Name: ${name}\nPhone: ${phone}\nEmail: ${email}\nVehicle: ${get('vehicle')}\n\n${details}`,
      attachments
    })
  });
  if (!sent.ok) {
    console.error('Resend failed', sent.status, await sent.text());
    return reply(502, { error: 'email failed' });
  }
  return reply(200, { ok: true });
}
