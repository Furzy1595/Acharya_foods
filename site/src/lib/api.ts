// Sends what a visitor wrote.
//
// 1. When the business system is linked ("api.baseUrl" in content/site.json), the message goes there.
// 2. Otherwise it is emailed to "forms.sendTo" through FormSubmit (formsubmit.co), a free
//    form-to-email service that needs no server. The first message ever sent asks the owner
//    of that mailbox to press "Activate" once; after that every message arrives as an email.
// 3. If neither works (no internet, service down, not activated yet), nothing is lost:
//    the form offers the same message by email, WhatsApp or phone instead.
import { content, findProduct } from '../content';

export type InquiryType = 'customer' | 'dealer' | 'support' | 'order';

export interface OrderLine {
  slug: string;
  name: string;
  qty: number;
  /** Price of one, in rupees. */
  price: number;
}

export interface Order {
  /** Our order number, e.g. AF-261206-4821. */
  number: string;
  lines: OrderLine[];
  subtotal: number;
  /** Street, tole or landmark. */
  address: string;
  /** Town or city, and district. */
  city: string;
  payment: string;
}

export interface Inquiry {
  type: InquiryType;
  name: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
  /** The product the visitor is asking about, if any. */
  productSlug?: string;
  /** Dealer applications. */
  businessName?: string;
  businessType?: string;
  location?: string;
  /** Products a dealer would like to stock (slugs). */
  interestedIn?: string[];
  /** Support requests. */
  boughtAt?: string;
  packDetails?: string;
  /** Orders placed in the shop. */
  order?: Order;
}

/** The order as lines of text: "2 × Mango Pickle (Rs 250) = Rs 500". */
export function orderText(order: Order): string {
  return [
    ...order.lines.map((l) => `${l.qty} × ${l.name} (Rs ${l.price}) = Rs ${l.qty * l.price}`),
    `Total for the products: Rs ${order.subtotal} (delivery charge to be confirmed)`,
  ].join('\n');
}

export type SendResult =
  | { ok: true; reference?: string; via: 'system' | 'email' }
  | { ok: false; reason: 'not-connected' | 'unreachable' | 'refused'; message?: string };

export function apiBase(): string {
  // VITE_API_BASE is for trying the site against a system on your own computer (see README).
  const base = (import.meta.env.VITE_API_BASE as string | undefined) || content.api.baseUrl || '';
  return base.trim().replace(/\/+$/, '');
}

function relayAddress(): string {
  const to = content.forms?.sendTo?.trim();
  const relay = content.forms?.relay?.trim();
  if (import.meta.env.VITE_NO_EMAIL_RELAY) return '';
  return to && relay ? relay + encodeURIComponent(to) : '';
}

/**
 * The Google Apps Script web app that sends forms from the business's own Gmail
 * (see docs/apps-script/README.md). Put its address here, or in "forms.gmailScript" in content/site.json.
 */
const GMAIL_SCRIPT = 'https://script.google.com/macros/s/AKfycbyJ3I2koNBgOq8RdqIxz34p8ZHrbUWjuFnqgUb0s7A2c4KSzUf617XGoe8Rj71qw94E/exec';

export function gmailScript(): string {
  const env = import.meta.env.VITE_GMAIL_SCRIPT as string | undefined;
  if (env === 'off') return '';
  const forms = content.forms as typeof content.forms & { gmailScript?: string };
  return (env || forms?.gmailScript || GMAIL_SCRIPT).trim();
}

/** True when a form can send by itself (business system, own Gmail or email relay). */
export const isConnected = () => apiBase() !== '' || gmailScript() !== '' || relayAddress() !== '';

const TIMEOUT_MS = 15_000;

export async function sendInquiry(
  inquiry: Inquiry,
  meta: { page: string; startedAt: number; trap: string },
): Promise<SendResult> {
  if (apiBase()) return sendToSystem(inquiry, meta);
  if (gmailScript()) {
    const sent = await sendByGmail(inquiry, meta);
    // FormSubmit is the backup if Google cannot be reached.
    if (sent.ok || sent.reason === 'refused' || !relayAddress()) return sent;
  }
  if (relayAddress()) return sendByEmail(inquiry, meta);
  return { ok: false, reason: 'not-connected' };
}

async function post(url: string, body: unknown): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      credentials: 'omit',
      signal: controller.signal,
      body: JSON.stringify(body),
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Sends the form to the Gmail script. It is posted as plain text, because Google's web apps do not
 * answer the browser's "may I send JSON?" check; the script reads the JSON from the text.
 */
async function sendByGmail(inquiry: Inquiry, meta: { page: string; startedAt: number; trap: string }): Promise<SendResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  try {
    const response = await fetch(gmailScript(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      credentials: 'omit',
      redirect: 'follow',
      signal: controller.signal,
      body: JSON.stringify({
        ...inquiry,
        lines: inquiryLines(inquiry),
        page: meta.page,
        website: meta.trap,
        elapsedMs: Date.now() - meta.startedAt,
      }),
    });
    const body = (await response.json().catch(() => ({}))) as { ok?: boolean; reference?: string; refused?: boolean; error?: string };
    if (response.ok && body.ok) return { ok: true, reference: body.reference, via: 'email' };
    if (body.refused) return { ok: false, reason: 'refused', message: body.error };
    return { ok: false, reason: 'unreachable' };
  } catch {
    return { ok: false, reason: 'unreachable' };
  } finally {
    clearTimeout(timer);
  }
}

async function sendToSystem(inquiry: Inquiry, meta: { page: string; startedAt: number; trap: string }): Promise<SendResult> {
  try {
    const asMessage: Inquiry =
      inquiry.type === 'order' && inquiry.order
        ? {
            ...inquiry,
            type: 'customer',
            subject: `New order ${inquiry.order.number}`,
            message: [orderText(inquiry.order), '', `Deliver to: ${inquiry.order.address}, ${inquiry.order.city}`, `Payment: ${inquiry.order.payment}`, inquiry.message ? `Note: ${inquiry.message}` : '']
              .filter(Boolean)
              .join('\n'),
          }
        : inquiry;
    const response = await post(`${apiBase()}/api/public/inquiries`, {
      ...asMessage,
      page: meta.page,
      // Two quiet checks against robots: a box people never see, and how long the form took.
      website: meta.trap,
      elapsedMs: Date.now() - meta.startedAt,
    });
    const body = (await response.json().catch(() => ({}))) as { reference?: string; error?: string };
    if (response.ok) return { ok: true, reference: body.reference, via: 'system' };
    // 4xx: the system looked at the message and said no (for example too many messages in a row).
    if (response.status >= 400 && response.status < 500) return { ok: false, reason: 'refused', message: body.error };
    return { ok: false, reason: 'unreachable' };
  } catch {
    return { ok: false, reason: 'unreachable' };
  }
}

const SUBJECT: Record<InquiryType, string> = {
  dealer: 'New dealership application',
  customer: 'New message from the website',
  support: 'New support request',
  order: 'New order',
};

/** The message as labelled lines, in the order the office wants to read them. */
export function inquiryLines(inquiry: Inquiry): [string, string][] {
  const typeLabel = content.dealership.businessTypes.find((t) => t.value === inquiry.businessType)?.label;
  const names = (inquiry.interestedIn ?? []).map((slug) => findProduct(slug)?.name ?? slug);
  const lines: [string, string | undefined][] = [
    ['Name', inquiry.name],
    ['Phone', inquiry.phone],
    ['Email', inquiry.email],
    ['Business name', inquiry.businessName],
    ['Type of business', typeLabel],
    ['Location', inquiry.location],
    ['Would like to stock', names.length ? names.join(', ') : undefined],
    ['Product', findProduct(inquiry.productSlug)?.name],
    ['Bought at', inquiry.boughtAt],
    ['Date or batch on the pack', inquiry.packDetails],
    ['Order number', inquiry.order?.number],
    ['Order', inquiry.order ? orderText(inquiry.order) : undefined],
    ['Deliver to', inquiry.order ? `${inquiry.order.address}, ${inquiry.order.city}` : undefined],
    ['Payment', inquiry.order?.payment],
    ['Subject', inquiry.subject],
    [inquiry.type === 'dealer' ? 'About the business' : inquiry.type === 'order' ? 'Note' : 'Message', inquiry.message],
  ];
  return lines.filter((l): l is [string, string] => Boolean(l[1]));
}

async function sendByEmail(inquiry: Inquiry, meta: { page: string; startedAt: number; trap: string }): Promise<SendResult> {
  // Robots: say "sent" and send nothing.
  if (meta.trap || Date.now() - meta.startedAt < 1500) return { ok: true, via: 'email' };
  const where = [inquiry.businessName, inquiry.location].filter(Boolean).join(', ');
  const body: Record<string, string> = {
    _subject: inquiry.order
      ? `${SUBJECT.order} ${inquiry.order.number}: ${inquiry.name}, Rs ${inquiry.order.subtotal} (${inquiry.order.city})`
      : `${SUBJECT[inquiry.type]}: ${inquiry.name}${where ? ` (${where})` : ''}`,
    _template: 'table',
    _captcha: 'false',
    ...Object.fromEntries(inquiryLines(inquiry)),
    'Sent from': content.site.url.replace(/\/$/, '') + meta.page,
  };
  if (inquiry.email) {
    body._replyto = inquiry.email;
    body.email = inquiry.email;
    // The copy the visitor receives straight away. FormSubmit sends it as plain text, so it is
    // written like a short letter; the longer designed emails are in docs/email-templates.
    const { contact, site } = content;
    const sign = `\n\nDhanyabad,\nAcharya Foods\n${contact.addressLine}\n${contact.phone} · ${contact.email}\n${site.url.replace(/\/$/, '')}`;
    const order = inquiry.type === 'order' ? inquiry.order : undefined;
    body._autoresponse = order
      ? `Namaste ${inquiry.name},\n\nThank you for your order! Your order number is ${order.number}.\n\n${orderText(order)}\n\nDeliver to: ${order.address}, ${order.city}\nPayment: ${order.payment}\n\nWhat happens next:\n1. We call you on ${inquiry.phone ?? 'your phone'} to confirm the delivery charge and the day it reaches you.\n2. You pay: cash on delivery, or in advance (we send the payment details).\n3. We pack your order fresh and send it on its way.\n\nWant to change something? Just reply to this email.${sign}`
      : inquiry.type === 'dealer'
        ? `Namaste ${inquiry.name},\n\nThank you for applying to become an Acharya Foods dealer${inquiry.businessName ? ` with ${inquiry.businessName}` : ''}. We have your application.\n\nWhat happens next:\n1. We call you within 48 hours to learn about your shop and your customers.\n2. We send you our dealer price list and terms.\n3. You place your first order, and we deliver it to your shop.${sign}`
        : inquiry.type === 'support'
          ? `Namaste ${inquiry.name},\n\nThank you for telling us. We are sorry something was not right, and we have your request. We will contact you soon to put it right.${sign}`
          : `Namaste ${inquiry.name},\n\nThank you for writing to Acharya Foods. We have your message and will get back to you soon.${sign}`;
  }
  try {
    const response = await post(relayAddress(), body);
    const answer = (await response.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
    if (response.ok && String(answer.success) === 'true') return { ok: true, via: 'email' };
    // Not activated yet, or the service refused: keep the visitor's words and offer email / phone.
    return { ok: false, reason: 'unreachable' };
  } catch {
    return { ok: false, reason: 'unreachable' };
  }
}
