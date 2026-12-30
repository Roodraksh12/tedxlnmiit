import nodemailer from 'nodemailer';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { readFile } from 'node:fs/promises';
import { timingSafeEqual } from 'node:crypto';

const sender = 'tedxlnmiit@lnmiit.ac.in';
const date = '10 January 2027';
const venue = 'LNMIIT, Jaipur';

export async function makeTicket({ name, id, category }) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(await readFile('public/fonts/poppins-latin-600-normal.woff2'), { subset: true });
  const mono = await pdf.embedFont(StandardFonts.Courier);
  const page = pdf.addPage([620, 330]);
  const red = rgb(234 / 255, 0, 40 / 255);
  const white = rgb(1, 1, 1);
  const black = rgb(.05, .04, .06);
  page.drawRectangle({ width: 620, height: 330, color: black });
  page.drawRectangle({ width: 620, height: 86, color: red });
  const label = (text, x, y, size, color = white, face = font) =>
    page.drawText(text, { x, y, size, color, font: face });
  label('TEDx', 28, 278, 28, red);
  label('LNMIIT', 99, 278, 28);
  label('ADMISSION   /   2027', 441, 284, 12, white, mono);
  label('INVENTING NORTH', 28, 224, 32);
  label('REGISTERED ATTENDEE', 30, 176, 11, red, mono);
  const size = Math.min(26, 560 / font.widthOfTextAtSize(name, 1));
  label(name, 29, 137, size);
  label(category, 30, 107, 13);
  label(date, 30, 51, 17);
  label(venue, 436, 51, 17);
  label('TICKET ID   ' + id, 30, 20, 12, white, mono);
  return Buffer.from(await pdf.save());
}

export default async function sendTicket(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const key = process.env.TICKET_SEND_SECRET;
  const password = process.env.TED_SMTP_APP_PASSWORD;
  if (!key || !password) return res.status(503).end();
  const auth = Buffer.from(req.headers.authorization || '');
  const expected = Buffer.from('Bearer ' + key);
  if (auth.length !== expected.length || !timingSafeEqual(auth, expected)) return res.status(401).end();
  const { name, email, id, category } = req.body || {};
  if (![name, email, id, category].every(v => typeof v === 'string' && v.trim() && v.length <= 254) ||
      !/^[^\s,;<>@]+@[^\s,;<>@]+\.[^\s,;<>@]+$/.test(email) ||
      !/^[a-f0-9-]{36}$/i.test(id) ||
      !['General audience', 'LNMIIT Student', 'LNMIIT Staff'].includes(category)) return res.status(400).end();
  let ticket;
  try {
    ticket = await makeTicket({ name, id, category });
  } catch {
    return res.status(422).end();
  }
  const smtp = nodemailer.createTransport({
    host: 'smtp.gmail.com', port: 465, secure: true,
    auth: { user: sender, pass: password.replace(/\s/g, '') },
    connectionTimeout: 8000, socketTimeout: 15000,
  });
  try {
    const result = await smtp.sendMail({
      from: { name: 'TEDxLNMIIT', address: sender },
      to: { address: email }, envelope: { from: sender, to: [email] },
      subject: 'Your TEDxLNMIIT 2027 registration is confirmed',
      text: [
        'Hello ' + name + ',', '',
        'We have verified your payment and confirmed your registration for TEDxLNMIIT 2027.',
        'Your personalized admission ticket is attached. Please show it at check-in.', '',
        'Inventing North', date, venue, category, 'Ticket ID  ' + id, '',
        'We look forward to welcoming you.', 'Team TEDxLNMIIT',
      ].join('\n'),
      attachments: [{ filename: 'TEDxLNMIIT-' + id + '.pdf', content: ticket }],
    });
    if (result.accepted.length === 1) return res.status(200).json({ sent: true });
  } catch {
    // A lost SMTP response can leave delivery uncertain. Never retry automatically.
  }
  return res.status(502).end();
}
