/**
 * Acharya Foods: website orders, dealer applications and messages, sent from your own Gmail.
 *
 * The website posts each form here. This script:
 *   1. emails it to you (the Gmail account that owns this script), with "Reply" going to the customer;
 *   2. sends the customer a designed confirmation email from your Gmail;
 *   3. adds a row to the Google Sheet "Acharya Foods – website" (one tab each for orders,
 *      dealers and messages), with a Status column for you to keep track.
 *
 * How to switch it on: see README.md next to this file.
 * Gmail allows about 100 emails a day from a free account; each form uses one or two.
 */

// ------------------------------------------------------------------ settings

var COMPANY = {
  name: 'Acharya Foods',
  address: 'Ratnanagar-3, Chitwan, Nepal',
  phone: '+977 9845222314',
  website: 'https://acharyafoods.com.np',
  logo: 'https://acharyafoods.com.np/logo.png',
  taglineNp: 'घरको स्वाद, २००६ देखि',
};
var SHEET_NAME = 'Acharya Foods – website';
var MAX_PER_10_MIN = 30; // more than this many forms in ten minutes is treated as a robot

// ------------------------------------------------------------------ entry points

/** Run this once from the editor (Run ▶ setup): it asks for permission and creates the sheet. */
function setup() {
  var sheet = spreadsheet_();
  Logger.log('Ready. Your sheet: ' + sheet.getUrl());
  Logger.log('Emails go to: ' + office_());
}

/** Opening the web app address in a browser just says it is working. */
function doGet() {
  return json_({ ok: true, service: 'Acharya Foods website forms' });
}

/** The website sends each form here. */
function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) || '{}';
    if (raw.length > 20000) return json_({ ok: false, refused: true, error: 'This message is too long.' });
    var data = JSON.parse(raw);

    // Robots: a hidden box people never see, and forms filled faster than a person can.
    if (data.website || (typeof data.elapsedMs === 'number' && data.elapsedMs < 1500)) return json_({ ok: true });
    if (tooMany_()) return json_({ ok: false, refused: true, error: 'Too many messages in a short time. Please call us or try again in a few minutes.' });

    clean_(data);
    var problem = check_(data);
    if (problem) return json_({ ok: false, refused: true, error: problem });

    var reference = reference_(data);
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      record_(data, reference);
    } finally {
      lock.releaseLock();
    }
    notifyOffice_(data, reference);
    if (data.email) confirmToCustomer_(data, reference);
    return json_({ ok: true, reference: reference });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

// ------------------------------------------------------------------ checks and records

/**
 * Anyone can post here, not only our website, so every text is cut to a sensible length first and
 * the order's numbers are made into real numbers again.
 */
function clean_(d) {
  var limits = { name: 80, phone: 30, email: 120, subject: 150, message: 3000, businessName: 120, location: 120, page: 200 };
  Object.keys(limits).forEach(function (k) {
    if (d[k] !== undefined) d[k] = String(d[k] == null ? '' : d[k]).slice(0, limits[k]);
  });
  // These go into the confirmation email's words: no web addresses and no new lines.
  ['name', 'businessName', 'location'].forEach(function (k) {
    if (d[k]) d[k] = d[k].replace(/[\r\n\t]+/g, ' ').replace(/(https?:\/\/|www\.)\S*/gi, '').trim();
  });
  d.lines = (Array.isArray(d.lines) ? d.lines : []).slice(0, 30).map(function (l) {
    return Array.isArray(l) ? [String(l[0]).slice(0, 60), String(l[1] == null ? '' : l[1]).slice(0, 4000)] : null;
  });
  if (d.type === 'order' && d.order) {
    var o = d.order;
    ['address', 'city', 'payment'].forEach(function (k) { o[k] = String(o[k] == null ? '' : o[k]).slice(0, 200); });
    if (Array.isArray(o.lines)) {
      o.lines = o.lines.slice(0, 51).map(function (l) {
        l = l || {};
        return {
          name: String(l.name || '').slice(0, 80),
          qty: Math.min(Math.max(Math.floor(Number(l.qty)) || 0, 0), 50),
          price: Math.max(Number(l.price) || 0, 0),
        };
      }).filter(function (l) { return l.name && l.qty; });
      // Added up here, not taken from the browser.
      o.subtotal = o.lines.reduce(function (n, l) { return n + l.qty * l.price; }, 0);
    }
  }
}

/** For the sheet: a text that starts like a formula (= + - @) is stored as plain text and never runs. */
function cell_(v) {
  return typeof v === 'string' && /^[\s]*[=+\-@]/.test(v) ? "'" + v : v;
}

function check_(d) {
  var types = ['order', 'dealer', 'customer', 'support'];
  if (types.indexOf(d.type) < 0) return 'Unknown form.';
  if (!str_(d.name)) return 'Write your name.';
  if (!str_(d.phone) && !str_(d.email)) return 'Write a phone number or an email so we can answer you.';
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return 'This email address is not complete.';
  if (d.type === 'order') {
    var o = d.order || {};
    if (!o.lines || !o.lines.length || o.lines.length > 50) return 'The order is empty.';
    if (!str_(o.address) || !str_(o.city)) return 'Write the delivery address.';
  }
  var size = JSON.stringify(d).length;
  if (size > 20000) return 'This message is too long.';
  return '';
}

function tooMany_() {
  var cache = CacheService.getScriptCache();
  var n = Number(cache.get('count') || 0) + 1;
  cache.put('count', String(n), 600);
  return n > MAX_PER_10_MIN;
}

function reference_(d) {
  if (d.type === 'order' && d.order && /^AF-\d{6}-\d{4}$/.test(d.order.number)) return d.order.number;
  var prefix = { dealer: 'DA', support: 'SR', customer: 'MS' }[d.type] || 'MS';
  var now = new Date();
  return prefix + '-' + Utilities.formatDate(now, 'Asia/Kathmandu', 'yyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000);
}

function spreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('sheetId');
  if (id) {
    try {
      return SpreadsheetApp.openById(id);
    } catch (e) {
      /* deleted: make a new one */
    }
  }
  var ss = SpreadsheetApp.create(SHEET_NAME);
  props.setProperty('sheetId', ss.getId());
  var tabs = {
    Orders: ['Date', 'Order number', 'Name', 'Phone', 'Email', 'Products', 'Products total (Rs)', 'Deliver to', 'Payment', 'Note', 'Status'],
    Dealers: ['Date', 'Reference', 'Name', 'Phone', 'Email', 'Business', 'Type', 'Location', 'Would like to stock', 'About the business', 'Status'],
    Messages: ['Date', 'Reference', 'Kind', 'Name', 'Phone', 'Email', 'Subject', 'Product', 'Message', 'Page', 'Status'],
  };
  var first = ss.getSheets()[0];
  Object.keys(tabs).forEach(function (name, i) {
    var sh = i === 0 ? first.setName(name) : ss.insertSheet(name);
    sh.getRange(1, 1, 1, tabs[name].length).setValues([tabs[name]]).setFontWeight('bold').setBackground('#0d110c').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  });
  return ss;
}

function record_(d, ref) {
  var ss = spreadsheet_();
  var when = Utilities.formatDate(new Date(), 'Asia/Kathmandu', 'yyyy-MM-dd HH:mm');
  if (d.type === 'order') {
    var o = d.order;
    ss.getSheetByName('Orders').appendRow([
      when, ref, d.name, "'" + (d.phone || ''), d.email || '',
      o.lines.map(function (l) { return l.qty + ' × ' + l.name; }).join(', '),
      o.subtotal, o.address + ', ' + o.city, o.payment, d.message || '', 'New',
    ].map(cell_));
  } else if (d.type === 'dealer') {
    ss.getSheetByName('Dealers').appendRow([
      when, ref, d.name, "'" + (d.phone || ''), d.email || '', d.businessName || '', label_(d, 'Type of business'),
      d.location || '', label_(d, 'Would like to stock'), d.message || '', 'New',
    ].map(cell_));
  } else {
    ss.getSheetByName('Messages').appendRow([
      when, ref, d.type === 'support' ? 'Support' : 'Message', d.name, "'" + (d.phone || ''), d.email || '',
      d.subject || '', label_(d, 'Product'), d.message || '', d.page || '', 'New',
    ].map(cell_));
  }
}

// ------------------------------------------------------------------ emails

function office_() {
  return Session.getEffectiveUser().getEmail();
}

/** The labelled lines the website sends with every form ("Name: …", "Order: …"). */
function lines_(d) {
  return (d.lines || []).filter(function (l) { return l && l.length === 2 && l[1]; });
}
function label_(d, label) {
  var hit = lines_(d).filter(function (l) { return l[0] === label; })[0];
  return hit ? hit[1] : '';
}

function notifyOffice_(d, ref) {
  var subject;
  if (d.type === 'order') subject = 'New order ' + ref + ': ' + d.name + ', Rs ' + d.order.subtotal + ' (' + d.order.city + ')';
  else if (d.type === 'dealer') subject = 'New dealership application: ' + d.name + (d.businessName ? ' (' + d.businessName + ', ' + (d.location || '') + ')' : '');
  else if (d.type === 'support') subject = 'New support request: ' + d.name;
  else subject = 'New message from the website: ' + d.name;

  var rows = [['Reference', ref]].concat(lines_(d));
  if (d.page) rows.push(['Sent from', COMPANY.website + d.page]);
  var body = [
    h1_(esc_(subject.split(':')[0])),
    p_('Reply to this email to answer ' + esc_(d.name) + ' directly' + (d.phone ? ', or call <a href="tel:' + esc_(d.phone) + '" style="color:#0f7d0d;font-weight:600;">' + esc_(d.phone) + '</a>' : '') + '.'),
    details_(rows.map(function (r) { return [esc_(r[0]), esc_(r[1]).replace(/\n/g, '<br>')]; })),
    p_('This is also saved in your sheet: <a href="' + spreadsheet_().getUrl() + '" style="color:#0f7d0d;">' + SHEET_NAME + '</a>.'),
  ].join('');
  var options = { htmlBody: layout_('New ' + (d.type === 'order' ? 'order' : d.type === 'dealer' ? 'dealer' : 'message'), body), name: COMPANY.name + ' website' };
  if (d.email) options.replyTo = d.email;
  MailApp.sendEmail(office_(), subject, plain_(rows), options);
}

function confirmToCustomer_(d, ref) {
  var subject, tag, body;
  var name = esc_(d.name);
  if (d.type === 'order') {
    var o = d.order;
    subject = 'We have your order ' + ref + ' – ' + COMPANY.name;
    tag = 'Order received';
    body = [
      h1_('Thank you for your order, ' + name),
      p_('Namaste! Your order <strong style="color:#0d110c;">' + ref + '</strong> has reached our kitchen in Ratnanagar. Here is what you chose:'),
      orderTable_(o),
      details_([['Deliver to', esc_(o.address + ', ' + o.city)], ['Payment', esc_(o.payment)]]),
      h2_('What happens next'),
      steps_([
        'We call you' + (d.phone ? ' on ' + esc_(d.phone) : '') + ' to confirm the delivery charge and the day it reaches you.',
        'You pay: cash on delivery, or in advance (we send the payment details).',
        'We pack your order fresh and send it on its way.',
      ]),
      p_('Want to change something? Just reply to this email.'),
    ].join('');
  } else if (d.type === 'dealer') {
    subject = 'We have your dealership application – ' + COMPANY.name;
    tag = 'Dealership';
    body = [
      h1_('Thank you for applying, ' + name),
      p_('Namaste! We are happy that ' + (d.businessName ? '<strong style="color:#0d110c;">' + esc_(d.businessName) + '</strong>' : 'your shop') + (d.location ? ' in ' + esc_(d.location) : '') + ' would like to stock Acharya Foods. Your reference is <strong style="color:#0d110c;">' + ref + '</strong>.'),
      h2_('What happens next'),
      steps_([
        'We call you within <strong style="color:#0d110c;">48 hours</strong> to learn about your shop and your customers.',
        'We send you our dealer price list and terms.',
        'You place your first order, and we deliver it to your shop.',
      ]),
    ].join('');
  } else if (d.type === 'support') {
    subject = 'We have your request ' + ref + ' – ' + COMPANY.name;
    tag = 'Support';
    body = [
      h1_('We are sorry, ' + name),
      p_('Thank you for telling us. A jar from our kitchen should always reach you in perfect shape. We have your request <strong style="color:#0d110c;">' + ref + '</strong> and will contact you soon to put it right.'),
    ].join('');
  } else {
    subject = 'Thank you for writing to ' + COMPANY.name;
    tag = 'Message received';
    body = [
      h1_('Thank you, ' + name),
      p_('Namaste! We have your message and will get back to you soon. Your reference is <strong style="color:#0d110c;">' + ref + '</strong>.'),
    ].join('');
  }
  body += signoff_();
  MailApp.sendEmail(d.email, subject, plainOf_(body), { htmlBody: layout_(tag, body), name: COMPANY.name, replyTo: office_() });
}

// ------------------------------------------------------------------ the look (same as docs/email-templates)

var FONT = "'Poppins', 'Segoe UI', Arial, Helvetica, sans-serif";
var TEXT = "'Inter', 'Segoe UI', Arial, Helvetica, sans-serif";

function esc_(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function str_(s) {
  return typeof s === 'string' && s.trim().length > 0;
}
function p_(html) {
  return '<p style="margin:0 0 14px;font-family:' + TEXT + ';font-size:15px;line-height:24px;color:#4c564a;">' + html + '</p>';
}
function h1_(html) {
  return '<h1 style="margin:0 0 12px;font-family:' + FONT + ';font-size:24px;line-height:30px;font-weight:700;color:#0d110c;">' + html + '</h1>';
}
function h2_(html) {
  return '<p style="margin:24px 0 10px;font-family:' + FONT + ';font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#0f7d0d;">' + html + '</p>';
}
function details_(rows) {
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f8f1;border-radius:12px;margin:0 0 16px;"><tr><td style="padding:6px 18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' +
    rows.map(function (r, i) {
      var top = i ? 'border-top:1px solid #e3e9df;' : '';
      return '<tr><td style="padding:10px 0;' + top + 'font-family:' + TEXT + ';font-size:14px;line-height:20px;color:#4c564a;width:38%;vertical-align:top;">' + r[0] +
        '</td><td style="padding:10px 0;' + top + 'font-family:' + TEXT + ';font-size:14px;line-height:20px;color:#0d110c;font-weight:600;vertical-align:top;">' + r[1] + '</td></tr>';
    }).join('') + '</table></td></tr></table>';
}
function orderTable_(o) {
  var row = function (left, right, bold, top) {
    var b = top ? 'border-top:1px solid #e3e9df;' : '';
    var font = 'font-family:' + (bold ? FONT : TEXT) + ';font-size:' + (bold ? 16 : 14) + 'px;line-height:20px;color:#0d110c;';
    return '<tr><td style="padding:10px 0;' + b + font + 'font-weight:' + (bold ? 700 : 400) + ';">' + left + '</td><td align="right" style="padding:10px 0;' + b + font + 'font-weight:' + (bold ? 700 : 600) + ';white-space:nowrap;">' + right + '</td></tr>';
  };
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;border-bottom:2px solid #0d110c;">' +
    o.lines.map(function (l, i) { return row(esc_(l.qty) + ' × ' + esc_(l.name), 'Rs ' + esc_(l.qty * l.price), false, i > 0); }).join('') +
    row('Products', 'Rs ' + esc_(o.subtotal), true, true) +
    '</table>' + p_('The delivery charge is added when we call you.');
}
function steps_(items) {
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;">' +
    items.map(function (t, i) {
      return '<tr><td width="40" valign="top" style="padding:6px 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="28" height="28" align="center" style="width:28px;height:28px;border-radius:14px;background:#0d110c;font-family:' + FONT + ';font-size:13px;font-weight:700;color:#ffffff;">' + (i + 1) +
        '</td></tr></table></td><td valign="top" style="padding:9px 0 6px;font-family:' + TEXT + ';font-size:15px;line-height:22px;color:#4c564a;">' + t + '</td></tr>';
    }).join('') + '</table>';
}
function signoff_() {
  var tel = COMPANY.phone.replace(/[^\d+]/g, '');
  return p_('Dhanyabad,<br><strong style="color:#0d110c;">' + COMPANY.name + '</strong><br>' + COMPANY.address + '<br><a href="tel:' + tel + '" style="color:#0f7d0d;">' + COMPANY.phone + '</a> · <a href="mailto:' + office_() + '" style="color:#0f7d0d;">' + office_() + '</a>');
}
function layout_(tag, body) {
  var tel = COMPANY.phone.replace(/[^\d+]/g, '');
  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>' +
    '<body style="margin:0;padding:0;background:#f4f8f1;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f8f1;"><tr><td align="center" style="padding:24px 12px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e3e9df;">' +
    '<tr><td style="padding:22px 28px 18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
    '<td valign="middle"><a href="' + COMPANY.website + '/"><img src="' + COMPANY.logo + '" width="96" alt="' + COMPANY.name + '" style="display:block;width:96px;height:auto;border:0;"></a></td>' +
    '<td valign="middle" align="right"><span style="display:inline-block;background:#0d110c;color:#ffffff;font-family:' + FONT + ';font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:6px 10px;border-radius:6px;">' + esc_(tag) + '</span></td>' +
    '</tr></table></td></tr><tr><td style="height:4px;background:#14a212;font-size:0;line-height:0;">&nbsp;</td></tr>' +
    '<tr><td style="padding:28px 28px 12px;">' + body + '</td></tr>' +
    '<tr><td style="background:#0d110c;padding:22px 28px;"><p style="margin:0 0 4px;font-family:' + FONT + ';font-size:16px;font-weight:700;color:#ffffff;">' + COMPANY.name + ' <span style="color:#14a212;">' + COMPANY.taglineNp + '</span></p>' +
    '<p style="margin:0;font-family:' + TEXT + ';font-size:13px;line-height:20px;color:#cfd8cc;">' + COMPANY.address + '<br><a href="tel:' + tel + '" style="color:#ffffff;text-decoration:none;">' + COMPANY.phone + '</a> · <a href="mailto:' + office_() + '" style="color:#ffffff;text-decoration:none;">' + office_() + '</a><br>' +
    '<a href="' + COMPANY.website + '/" style="color:#14a212;text-decoration:none;">' + COMPANY.website.replace('https://', '') + '</a></p></td></tr>' +
    '</table></td></tr></table></body></html>';
}
function plain_(rows) {
  return rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
}
function plainOf_(html) {
  return html.replace(/<br\s*\/?>/g, '\n').replace(/<\/(p|h1|tr)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
