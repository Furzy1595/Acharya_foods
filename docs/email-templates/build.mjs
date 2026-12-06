// Builds the Acharya Foods email templates.
//
//   node docs/email-templates/build.mjs
//
// Writes one .html file per email (ready to send from any email program) and index.html,
// a page that shows them all with "Copy email" buttons for pasting into Gmail.
// The words of each email are below; the look is in `layout()`. Everything is inline-styled
// tables, because that is the only thing every email app (Gmail, Outlook, phones) shows the same.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = JSON.parse(fs.readFileSync(path.join(here, '../../site/content/site.json'), 'utf8'));
const { contact } = site;
const SITE_URL = site.site.url.replace(/\/$/, '');
const TEL = contact.phone.replace(/[^\d+]/g, '');

// Colours from the logo.
const C = {
  leaf: '#14a212',
  brand: '#0f7d0d',
  coal: '#0d110c',
  ink: '#0d110c',
  soft: '#4c564a',
  mist: '#f4f8f1',
  line: '#e3e9df',
  sun: '#fff3cc',
};
const FONT = "'Poppins', 'Segoe UI', Arial, Helvetica, sans-serif";
const TEXT = "'Inter', 'Segoe UI', Arial, Helvetica, sans-serif";

// ------------------------------------------------------------------ building blocks

/** Something to fill in before sending: shown on a yellow marker so it is never missed. */
const f = (label) => `<span style="background:${C.sun};color:${C.ink};padding:1px 4px;border-radius:4px;">[${label}]</span>`;

const p = (html) => `<p style="margin:0 0 14px;font-family:${TEXT};font-size:15px;line-height:24px;color:${C.soft};">${html}</p>`;
const h1 = (html) => `<h1 style="margin:0 0 12px;font-family:${FONT};font-size:24px;line-height:30px;font-weight:700;color:${C.ink};">${html}</h1>`;
const h2 = (html) =>
  `<p style="margin:24px 0 10px;font-family:${FONT};font-size:12px;line-height:16px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${C.brand};">${html}</p>`;

/** Label / value rows in a soft green box: order details, bank details, dates. */
function details(rows) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.mist};border-radius:12px;margin:0 0 16px;">
  <tr><td style="padding:6px 18px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${rows
  .map(
    ([label, value], i) => `      <tr>
        <td style="padding:10px 0;${i ? `border-top:1px solid ${C.line};` : ''}font-family:${TEXT};font-size:14px;line-height:20px;color:${C.soft};width:42%;vertical-align:top;">${label}</td>
        <td style="padding:10px 0;${i ? `border-top:1px solid ${C.line};` : ''}font-family:${TEXT};font-size:14px;line-height:20px;color:${C.ink};font-weight:600;vertical-align:top;">${value}</td>
      </tr>`,
  )
  .join('\n')}
    </table>
  </td></tr>
</table>`;
}

/** The products of an order, with quantities, prices and the total. */
function orderTable({ lines, extra = [], total, totalLabel = 'Total' }) {
  const row = (left, right, bold = false, top = true) => `      <tr>
        <td style="padding:10px 0;${top ? `border-top:1px solid ${C.line};` : ''}font-family:${bold ? FONT : TEXT};font-size:${bold ? 16 : 14}px;line-height:20px;color:${C.ink};font-weight:${bold ? 700 : 400};">${left}</td>
        <td align="right" style="padding:10px 0;${top ? `border-top:1px solid ${C.line};` : ''}font-family:${bold ? FONT : TEXT};font-size:${bold ? 16 : 14}px;line-height:20px;color:${C.ink};font-weight:${bold ? 700 : 600};white-space:nowrap;">${right}</td>
      </tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;border-bottom:2px solid ${C.ink};">
${lines.map(([name, price], i) => row(name, price, false, i > 0)).join('\n')}
${extra.map(([name, price]) => row(name, price)).join('\n')}
${row(totalLabel, total, true)}
</table>`;
}

/** Numbered next steps. */
function steps(items) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;">
${items
  .map(
    (text, i) => `  <tr>
    <td width="40" valign="top" style="padding:6px 0;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="28" height="28" align="center" style="width:28px;height:28px;border-radius:14px;background:${C.coal};font-family:${FONT};font-size:13px;font-weight:700;color:#ffffff;">${i + 1}</td></tr></table>
    </td>
    <td valign="top" style="padding:9px 0 6px;font-family:${TEXT};font-size:15px;line-height:22px;color:${C.soft};">${text}</td>
  </tr>`,
  )
  .join('\n')}
</table>`;
}

/** A big number in a box: the amount to pay. */
const amount = (label, value) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;">
  <tr><td align="center" style="background:${C.coal};border-radius:12px;padding:20px;">
    <p style="margin:0;font-family:${FONT};font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#cfd8cc;">${label}</p>
    <p style="margin:6px 0 0;font-family:${FONT};font-size:32px;line-height:38px;font-weight:700;color:#ffffff;">${value}</p>
  </td></tr>
</table>`;

/** A button that works in every email app (a coloured table cell with a link). */
const button = (label, href, colour = C.brand) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 18px;">
  <tr><td align="center" bgcolor="${colour}" style="border-radius:10px;">
    <a href="${href}" style="display:inline-block;padding:13px 26px;font-family:${FONT};font-size:14px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#ffffff;text-decoration:none;border-radius:10px;">${label}</a>
  </td></tr>
</table>`;

const note = (html) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;"><tr><td style="border-left:4px solid ${C.leaf};padding:4px 0 4px 14px;font-family:${TEXT};font-size:14px;line-height:21px;color:${C.soft};">${html}</td></tr></table>`;

/** Every email ends with the company: name, address and how to reach it (no personal names). */
const signoff = () =>
  p(`Dhanyabad,<br><strong style="color:${C.ink};">Acharya Foods</strong><br>${contact.addressLine}<br><a href="tel:${TEL}" style="color:${C.brand};">${contact.phone}</a> · <a href="mailto:${contact.email}" style="color:${C.brand};">${contact.email}</a>`);

/** The whole email: logo and a tag on top, a green line, the words, and a black footer. */
function layout({ tag, preheader, body }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<title>Acharya Foods</title>
</head>
<body style="margin:0;padding:0;background:${C.mist};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.mist};">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.mist};">
<tr><td align="center" style="padding:24px 12px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid ${C.line};">
    <tr><td style="padding:22px 28px 18px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle"><a href="${SITE_URL}/"><img src="${SITE_URL}/logo.png" width="96" alt="Acharya Foods" style="display:block;width:96px;height:auto;border:0;"></a></td>
        <td valign="middle" align="right"><span style="display:inline-block;background:${C.coal};color:#ffffff;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:6px 10px;border-radius:6px;">${tag}</span></td>
      </tr></table>
    </td></tr>
    <tr><td style="height:4px;background:${C.leaf};font-size:0;line-height:0;">&nbsp;</td></tr>
    <tr><td style="padding:28px 28px 12px;">
${body}
    </td></tr>
    <tr><td style="background:${C.coal};padding:22px 28px;">
      <p style="margin:0 0 4px;font-family:${FONT};font-size:16px;font-weight:700;color:#ffffff;">Acharya Foods <span style="color:${C.leaf};" lang="ne">${site.site.taglineNp}</span></p>
      <p style="margin:0;font-family:${TEXT};font-size:13px;line-height:20px;color:#cfd8cc;">${contact.addressLine}<br>
        <a href="tel:${TEL}" style="color:#ffffff;text-decoration:none;">${contact.phone}</a> · <a href="mailto:${contact.email}" style="color:#ffffff;text-decoration:none;">${contact.email}</a><br>
        <a href="${SITE_URL}/" style="color:${C.leaf};text-decoration:none;">${SITE_URL.replace('https://', '')}</a></p>
    </td></tr>
  </table>
  <p style="margin:14px 0 0;font-family:${TEXT};font-size:12px;line-height:18px;color:${C.soft};">Pickles, spices and flours, made by hand in Chitwan since ${site.site.established}.</p>
</td></tr>
</table>
</body>
</html>
`;
}

// ------------------------------------------------------------------ the emails

const ORDER = f('AF-261206-4821');
const NAME = f('Customer name');
const lines = [
  [`${f('2')} × ${f('Mango Pickle')}`, `Rs ${f('500')}`],
  [`${f('1')} × ${f('Millet Flour')}`, `Rs ${f('140')}`],
];

const templates = [
  // -------- Orders
  {
    group: 'Orders',
    slug: 'order-received',
    title: 'Order received',
    when: 'Straight after a website order arrives (the website also sends a short automatic copy).',
    subject: `We have your order ${'[AF-261206-4821]'} – Acharya Foods`,
    tag: 'Order received',
    preheader: 'Thank you! We will call you soon to confirm delivery.',
    body: [
      h1(`Thank you for your order, ${NAME}`),
      p(`Namaste! Your order <strong style="color:${C.ink};">${ORDER}</strong> has reached our kitchen in Ratnanagar. Here is what you chose:`),
      orderTable({ lines, total: `Rs ${f('640')}`, totalLabel: 'Products' }),
      h2('What happens next'),
      steps([
        `We call you on ${f('phone number')} to confirm the delivery charge and the day it reaches you.`,
        `You pay: cash on delivery, or in advance (we send the payment details).`,
        `We pack your order fresh and send it on its way.`,
      ]),
      p(`Want to change something? Just reply to this email or call us on <a href="tel:${TEL}" style="color:${C.brand};font-weight:600;">${contact.phone}</a>.`),
      signoff(),
    ],
  },
  {
    group: 'Orders',
    slug: 'order-confirmed',
    title: 'Order confirmed',
    when: 'After you have called the customer and agreed the delivery charge and date.',
    subject: `Order [AF-261206-4821] confirmed – arriving [date]`,
    tag: 'Order confirmed',
    preheader: 'Your order is confirmed. Here are the final amount and delivery day.',
    body: [
      h1(`Your order is confirmed`),
      p(`Namaste ${NAME}, thank you for talking with us. Your order <strong style="color:${C.ink};">${ORDER}</strong> is confirmed:`),
      orderTable({ lines, extra: [['Delivery charge', `Rs ${f('100')}`]], total: `Rs ${f('740')}`, totalLabel: 'Total to pay' }),
      details([
        ['Payment', f('Cash on delivery / Paid in advance')],
        ['Deliver to', f('Street, town, district')],
        ['Expected delivery', f('Day, date')],
        ['Sent by', f('Courier or our own van')],
      ]),
      note(`For cash on delivery, please keep <strong style="color:${C.ink};">Rs ${f('740')}</strong> ready when the parcel arrives.`),
      p(`We will email you again when your order leaves our kitchen.`),
      signoff(),
    ],
  },
  {
    group: 'Payments',
    slug: 'payment-details',
    title: 'Payment details (pay in advance)',
    when: 'When a customer chose "Pay in advance", or a dealer needs to pay for stock.',
    subject: `Payment details for order [AF-261206-4821] – Acharya Foods`,
    tag: 'Payment details',
    preheader: 'How to pay for your order, and what to write as the remark.',
    body: [
      h1(`How to pay for your order`),
      p(`Namaste ${NAME}, here are the details to pay for order <strong style="color:${C.ink};">${ORDER}</strong>.`),
      amount('Amount to pay', `Rs ${f('740')}`),
      h2('Bank transfer'),
      details([
        ['Account name', f('Acharya Foods Udhog')],
        ['Bank', f('Bank name')],
        ['Branch', f('Branch')],
        ['Account number', f('Account number')],
      ]),
      h2('Mobile wallet'),
      details([
        ['eSewa / Khalti ID', f('98XXXXXXXX')],
        ['Account name', f('Name on the wallet')],
      ]),
      note(`Please write <strong style="color:${C.ink};">${ORDER}</strong> as the remark, and reply to this email with a screenshot of the payment. We send your order as soon as we see it.`),
      p(`Please pay by <strong style="color:${C.ink};">${f('date')}</strong> so we can keep your order in this week's batch.`),
      signoff(),
    ],
  },
  {
    group: 'Payments',
    slug: 'payment-received',
    title: 'Payment received',
    when: 'As soon as a payment shows in the bank or wallet.',
    subject: `Payment received for order [AF-261206-4821] – thank you`,
    tag: 'Payment received',
    preheader: 'We have received your payment. Your order is being packed.',
    body: [
      h1(`Payment received, thank you!`),
      p(`Namaste ${NAME}, we have received your payment for order <strong style="color:${C.ink};">${ORDER}</strong>.`),
      details([
        ['Amount received', `Rs ${f('740')}`],
        ['Paid by', f('Bank transfer / eSewa / Khalti')],
        ['Received on', f('Date')],
        ['Reference', f('Transaction ID')],
      ]),
      p(`Your order is now being packed. We will email you when it is on its way. Keep this email as your receipt.`),
      signoff(),
    ],
  },
  {
    group: 'Orders',
    slug: 'order-dispatched',
    title: 'Order on its way',
    when: 'When the parcel leaves your kitchen.',
    subject: `Your order [AF-261206-4821] is on its way`,
    tag: 'On its way',
    preheader: 'Your order has left our kitchen. Here is how to follow it.',
    body: [
      h1(`Your order is on its way`),
      p(`Namaste ${NAME}, good news: order <strong style="color:${C.ink};">${ORDER}</strong> has left our kitchen in Ratnanagar.`),
      details([
        ['Sent with', f('Courier name')],
        ['Tracking / parcel number', f('Number')],
        ['Expected', f('Day, date')],
        ['Amount to pay on delivery', `Rs ${f('740 / Already paid')}`],
      ]),
      button('Track your parcel', '[tracking link]'),
      note(`Please open the box when it arrives. If a jar is damaged, take a photo and reply to this email: we will send a new one.`),
      signoff(),
    ],
  },
  {
    group: 'Orders',
    slug: 'order-thank-you',
    title: 'Thank you and review',
    when: 'A few days after delivery.',
    subject: `How did you like your Acharya achar?`,
    tag: 'Thank you',
    preheader: 'We hope you are enjoying it. A short review helps other families find us.',
    body: [
      h1(`We hope you are enjoying it, ${NAME}`),
      p(`Thank you for buying from a small family kitchen. Every jar is made by hand in Chitwan, the same way we have made it since ${site.site.established}.`),
      p(`If you liked it, a short Google review would mean a lot to us. It helps other families find real Nepali achar.`),
      button('Write a Google review', '[Google review link]'),
      p(`Ready for more? You can order again on <a href="${SITE_URL}/products/" style="color:${C.brand};font-weight:600;">our website</a> or call <a href="tel:${TEL}" style="color:${C.brand};font-weight:600;">${contact.phone}</a>.`),
      signoff(),
    ],
  },

  // -------- Dealers
  {
    group: 'Dealers',
    slug: 'dealer-application-received',
    title: 'Application received',
    when: 'Straight after a dealership application arrives.',
    subject: `We have your dealership application – Acharya Foods`,
    tag: 'Dealership',
    preheader: 'Thank you for applying. We will call you within 48 hours.',
    body: [
      h1(`Thank you for applying, ${f('Name')}`),
      p(`Namaste! We are happy that <strong style="color:${C.ink};">${f('Shop or business name')}</strong> in ${f('Town, district')} would like to stock Acharya Foods.`),
      h2('What happens next'),
      steps([
        `We call you within <strong style="color:${C.ink};">48 hours</strong> to learn about your shop and your customers.`,
        `We send you our dealer price list and terms.`,
        `You place your first order, and we deliver it to your shop.`,
      ]),
      p(`If you have questions before then, reply to this email or call <a href="tel:${TEL}" style="color:${C.brand};font-weight:600;">${contact.phone}</a>.`),
      signoff(),
    ],
  },
  {
    group: 'Dealers',
    slug: 'dealer-approved',
    title: 'Welcome, new dealer',
    when: 'When you have agreed to work with a new dealer.',
    subject: `Welcome to Acharya Foods, [Shop name]!`,
    tag: 'Welcome dealer',
    preheader: 'You are now an Acharya Foods dealer. Here are the next steps.',
    body: [
      h1(`Welcome to the Acharya Foods family`),
      p(`Namaste ${f('Name')}, we are glad to have <strong style="color:${C.ink};">${f('Shop name')}</strong> as an Acharya Foods dealer.`),
      details([
        ['Dealer number', f('D-001')],
        ['Area', f('Town, district')],
        ['Dealer margin', f('XX%')],
        ['Minimum first order', `Rs ${f('amount')}`],
        ['Payment terms', f('Advance / Cash on delivery / 15 days credit')],
        ['Questions and orders', `${contact.phone} · ${contact.email}`],
      ]),
      h2('Please send us'),
      steps([`A copy of your PAN or VAT certificate.`, `A photo of your shop front.`, `Your first order (reply to this email with the products and quantities).`]),
      note(`Our dealer price list is attached to this email.`),
      p(`We will support you with posters and samples for your counter. Thank you for trusting us.`),
      signoff(),
    ],
  },
  {
    group: 'Dealers',
    slug: 'dealer-order-confirmed',
    title: 'Dealer order and invoice',
    when: 'When a dealer places a stock order.',
    subject: `Stock order [DO-0001] confirmed – [Shop name]`,
    tag: 'Dealer order',
    preheader: 'Your stock order is confirmed. Invoice and delivery details inside.',
    body: [
      h1(`Your stock order is confirmed`),
      p(`Namaste ${f('Name')}, thank you for your order. Here are the details for <strong style="color:${C.ink};">${f('Shop name')}</strong>:`),
      orderTable({
        lines: [
          [`${f('24')} × ${f('Mango Pickle 400 g')}`, `Rs ${f('4,800')}`],
          [`${f('12')} × ${f('Chatpat Masala')}`, `Rs ${f('960')}`],
        ],
        extra: [['Delivery', `Rs ${f('0')}`]],
        total: `Rs ${f('5,760')}`,
        totalLabel: 'Invoice total',
      }),
      details([
        ['Order number', f('DO-0001')],
        ['Invoice number', f('INV-0001')],
        ['Payment', f('Due by date / Paid')],
        ['Delivery', f('Day, date')],
      ]),
      note(`The invoice is attached. Payment details are in our earlier email, or reply and we will send them again.`),
      signoff(),
    ],
  },
  {
    group: 'Dealers',
    slug: 'dealer-not-now',
    title: 'Application: not right now',
    when: 'When you cannot take on a dealer yet (for example, the area already has one).',
    subject: `Your dealership application – Acharya Foods`,
    tag: 'Dealership',
    preheader: 'Thank you for your interest in Acharya Foods.',
    body: [
      h1(`Thank you for your interest`),
      p(`Namaste ${f('Name')}, thank you for wanting to stock Acharya Foods at ${f('Shop name')}.`),
      p(`${f('We already have a dealer in your area')}, so we cannot add a new dealer there right now. We have kept your details and will contact you first if this changes.`),
      p(`Meanwhile, you can buy from our dealer ${f('Dealer name, phone')} at dealer prices.`),
      signoff(),
    ],
  },

  // -------- Support
  {
    group: 'Support',
    slug: 'support-reply',
    title: 'Problem with a product',
    when: 'When a customer reports a damaged jar or a problem.',
    subject: `About your ${'[product]'} – we are sorry`,
    tag: 'Support',
    preheader: 'We are sorry. Here is how we will put it right.',
    body: [
      h1(`We are sorry, ${NAME}`),
      p(`Thank you for telling us about the problem with your <strong style="color:${C.ink};">${f('product')}</strong>. A jar from our kitchen should always reach you in perfect shape.`),
      details([
        ['Your request', f('REF-0001')],
        ['What we will do', f('Send a new jar free / Refund Rs amount')],
        ['When', f('Day, date')],
      ]),
      p(`We have also checked the batch (${f('batch')}) so it does not happen again.`),
      signoff(),
    ],
  },
];

// ------------------------------------------------------------------ write the files

const out = here;
const plain = (html) =>
  html
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<\/(p|h1|tr)>/g, '\n')
    .replace(/<\/td>/g, '  ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

fs.copyFileSync(path.join(here, '../../site/public/logo.png'), path.join(out, 'logo.png'));
const built = templates.map((t) => {
  const html = layout({ tag: t.tag, preheader: t.preheader, body: t.body.join('\n') });
  fs.writeFileSync(path.join(out, `${t.slug}.html`), html);
  // The same email for the preview page, with the logo from this folder (works offline too).
  fs.mkdirSync(path.join(out, 'preview'), { recursive: true });
  fs.writeFileSync(path.join(out, 'preview', `${t.slug}.html`), html.replaceAll(`${SITE_URL}/logo.png`, '../logo.png'));
  return { ...t, html, text: plain(t.body.join('\n')) };
});

const groups = [...new Set(built.map((t) => t.group))];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const gallery = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Acharya Foods – email templates</title>
<style>
  :root { --leaf:${C.leaf}; --brand:${C.brand}; --coal:${C.coal}; --mist:${C.mist}; --line:${C.line}; --soft:${C.soft}; }
  * { box-sizing: border-box; }
  body { margin:0; font-family:${TEXT}; color:var(--coal); background:#fff; }
  header { position:sticky; top:0; z-index:5; background:#fff; border-bottom:1px solid var(--line); }
  .bar { height:4px; background:var(--leaf); }
  .top { max-width:1200px; margin:0 auto; padding:16px 24px; display:flex; gap:16px; align-items:center; flex-wrap:wrap; }
  .top img { height:44px; }
  .top h1 { font-family:${FONT}; font-size:20px; margin:0; }
  nav { display:flex; gap:8px; flex-wrap:wrap; margin-left:auto; }
  nav a { font-family:${FONT}; font-size:12px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:var(--coal); text-decoration:none; padding:8px 12px; border:1.5px solid var(--coal); border-radius:8px; }
  nav a:hover { background:var(--coal); color:#fff; }
  main { max-width:1200px; margin:0 auto; padding:24px; }
  .how { background:var(--mist); border-radius:16px; padding:20px 24px; line-height:1.6; }
  .how h2 { font-family:${FONT}; margin:0 0 6px; font-size:18px; }
  .how ol { margin:6px 0 0; padding-left:20px; }
  mark { background:${C.sun}; padding:0 4px; border-radius:4px; }
  .group { font-family:${FONT}; font-size:13px; letter-spacing:3px; text-transform:uppercase; color:var(--brand); margin:40px 0 12px; }
  .card { display:grid; grid-template-columns: 320px 1fr; gap:24px; border:1px solid var(--line); border-radius:16px; padding:20px; margin:0 0 20px; scroll-margin-top:100px; }
  .card h3 { font-family:${FONT}; font-size:22px; margin:0 0 6px; }
  .when { color:var(--soft); margin:0 0 14px; line-height:1.5; }
  .subject { background:var(--mist); border-radius:10px; padding:10px 12px; font-size:14px; margin:0 0 14px; word-break:break-word; }
  .subject b { display:block; font-size:11px; letter-spacing:1.5px; text-transform:uppercase; color:var(--soft); margin-bottom:2px; }
  .btns { display:flex; flex-wrap:wrap; gap:8px; }
  button, .open { font-family:${FONT}; font-size:12px; font-weight:700; letter-spacing:1px; text-transform:uppercase; border-radius:8px; padding:11px 14px; cursor:pointer; border:1.5px solid var(--coal); background:#fff; color:var(--coal); text-decoration:none; }
  button.main { background:var(--brand); border-color:var(--brand); color:#fff; }
  button.done { background:var(--coal); border-color:var(--coal); color:#fff; }
  .preview { border:1px solid var(--line); border-radius:12px; overflow:hidden; background:var(--mist); }
  .preview iframe { width:100%; height:640px; border:0; display:block; }
  @media (max-width: 860px) { .card { grid-template-columns:1fr; } nav { margin-left:0; } }
</style>
</head>
<body>
<header><div class="bar"></div><div class="top">
  <img src="logo.png" alt="Acharya Foods">
  <h1>Email templates</h1>
  <nav>${groups.map((g) => `<a href="#${g.toLowerCase()}">${g}</a>`).join('')}</nav>
</div></header>
<main>
  <section class="how">
    <h2>How to use them in Gmail</h2>
    <ol>
      <li>Press <strong>Copy email</strong> on the one you need, open Gmail, press Compose and paste (Ctrl+V) into the message.</li>
      <li>Press <strong>Copy subject</strong> and paste it into the subject line.</li>
      <li>Replace every <mark>[yellow]</mark> part with the real details, and remove the yellow (select it, then Remove formatting, the T with a line under the toolbar).</li>
      <li>To keep one ready in Gmail: Settings → See all settings → Advanced → Templates → Enable. Then paste a template into a new email, and choose ⋮ → Templates → Save draft as template.</li>
    </ol>
  </section>
${groups
  .map(
    (g) => `  <p class="group" id="${g.toLowerCase()}">${g}</p>
${built
  .filter((t) => t.group === g)
  .map(
    (t) => `  <article class="card" id="${t.slug}">
    <div>
      <h3>${t.title}</h3>
      <p class="when">${t.when}</p>
      <p class="subject"><b>Subject</b>${esc(t.subject)}</p>
      <div class="btns">
        <button class="main" data-copy="html" data-slug="${t.slug}">Copy email</button>
        <button data-copy="subject" data-slug="${t.slug}">Copy subject</button>
        <a class="open" href="${t.slug}.html" target="_blank" rel="noopener">Open</a>
      </div>
    </div>
    <div class="preview"><iframe title="${esc(t.title)} preview" src="preview/${t.slug}.html" loading="lazy"></iframe></div>
  </article>`,
  )
  .join('\n')}`,
  )
  .join('\n')}
</main>
<script>
const T = ${JSON.stringify(Object.fromEntries(built.map((t) => [t.slug, { subject: t.subject, html: t.html, text: t.text }]))).replace(/</g, '\\u003c')};
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-copy]');
  if (!b) return;
  const t = T[b.dataset.slug];
  try {
    if (b.dataset.copy === 'subject') await navigator.clipboard.writeText(t.subject);
    else {
      // The email itself (what Gmail shows), without the page around it.
      const body = t.html.slice(t.html.indexOf('<body'), t.html.indexOf('</body>'));
      const inner = body.slice(body.indexOf('>') + 1);
      await navigator.clipboard.write([new ClipboardItem({
        'text/html': new Blob([inner], { type: 'text/html' }),
        'text/plain': new Blob([t.text], { type: 'text/plain' }),
      })]);
    }
    const was = b.textContent; b.textContent = 'Copied'; b.classList.add('done');
    setTimeout(() => { b.textContent = was; b.classList.remove('done'); }, 1600);
  } catch {
    b.textContent = 'Press Open, then Ctrl+A, Ctrl+C';
  }
});
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(out, 'index.html'), gallery);
console.log(`email templates: ${built.length} emails + index.html in ${path.relative(process.cwd(), out) || '.'}`);
