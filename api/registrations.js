import { randomUUID } from 'node:crypto';

export default async function registrations(req, res) {
  const endpoint = process.env.REGISTRATION_WEBHOOK_URL;
  const secret = process.env.REGISTRATION_SECRET;
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ enabled: Boolean(endpoint && secret) });
  if (req.method !== 'POST') return res.status(405).end();
  if (!endpoint || !secret) return res.status(503).end();
  if (!req.headers['content-type']?.startsWith('application/json')) return res.status(415).end();

  const data = req.body;
  const student = data?.audience === 'lnmiit';
  const fields = ['name', 'email', 'phone', 'paymentReference'];
  if (student) fields.push('attendeeType', 'instituteId');
  if ((!student && data?.audience !== 'general') ||
      fields.some(key => typeof data[key] !== 'string' || !data[key].trim() || data[key].length > 254) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
      (student && !['Student', 'Staff'].includes(data.attendeeType))) {
    return res.status(400).end();
  }
  const image = data.paymentScreenshot;
  if (typeof image !== 'string' || image.length > 4000000 ||
      !/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(image)) {
    return res.status(400).end();
  }
  const row = { id: randomUUID(), submittedAt: new Date().toISOString(), audience: data.audience };
  for (const key of fields) {
    const value = data[key].trim();
    row[key] = /^[=+@-]/.test(value) ? "'" + value : value;
  }
  try {
    const result = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, row, paymentScreenshot: image }),
      signal: AbortSignal.timeout(20000),
    });
    const reply = result.ok ? await result.json() : null;
    if (reply?.duplicate) return res.status(409).end();
    if (reply?.saved === true) return res.status(201).end();
  } catch {
    // Avoid logging attendee details or the private webhook URL.
  }
  return res.status(502).end();
}
