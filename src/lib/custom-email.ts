import { type Brief, briefItems, briefRows } from "./brief";

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

const serif = "'Cormorant Garamond',Georgia,'Times New Roman',serif";
const sans = "Inter,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";

/**
 * The request as an email in the style of the site. Tables and inline styles, because mail programs know little else.
 * The preview on the page and the message that is sent both come from here.
 */
export function customEmail(brief: Brief, origin: string) {
  const name = oneLine(brief.name) || "Your name";
  const idea = brief.idea.trim();
  const rows = briefRows(brief);
  const contact = [brief.email, brief.phone].map(oneLine).filter(Boolean);
  const subject = `Custom request: ${briefItems[brief.item].toLowerCase()}, ${name}`;

  const text = [
    "BIFROST JEWELLERY",
    "Custom request",
    "",
    "Hello,",
    "",
    `I would like to have a piece made: ${briefItems[brief.item].toLowerCase()}.`,
    "",
    ...rows.map(([k, v]) => `${k}: ${oneLine(v)}`),
    ...(idea ? ["", "My idea:", idea] : []),
    "",
    "Please let me know what is possible, and what it would cost.",
    "",
    name,
    ...contact,
  ].join("\n");

  const row = ([k, v]: [string, string]) => `<tr>
<td style="padding:12px 16px 12px 0;border-bottom:1px solid #e7e2da;font:14px/1.5 ${sans};color:#6b6259;width:38%;vertical-align:top">${escape(k)}</td>
<td style="padding:12px 0;border-bottom:1px solid #e7e2da;font:14px/1.5 ${sans};color:#1a1a1a;vertical-align:top">${escape(oneLine(v))}</td>
</tr>`;

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(subject)}</title></head>
<body style="margin:0;background:#e7e2da">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e7e2da"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#faf8f5;border:1px solid #183580">
<tr><td align="center" bgcolor="#0a1842" style="background:#0a1842;padding:34px 24px 30px">
<img src="${escape(origin)}/brand/email-logo.png" width="208" alt="Bifrost Jewellery" style="display:block;border:0;width:208px;height:auto;color:#faf8f5;font:24px ${serif}">
</td></tr>
<tr><td style="padding:38px 32px 0">
<p style="margin:0;font:13px/1.4 ${sans};color:#183580">&#10022;&nbsp; Custom request</p>
<h1 style="margin:12px 0 0;font:400 34px/1.1 ${serif};color:#1a1a1a">${escape(briefItems[brief.item])}</h1>
<p style="margin:20px 0 0;font:15px/1.65 ${sans};color:#1a1a1a">Hello,<br><br>I would like to have a piece made. These are my wishes so far.</p>
</td></tr>
<tr><td style="padding:22px 32px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #183580">${rows.map(row).join("")}</table></td></tr>
${
  idea
    ? `<tr><td style="padding:28px 32px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="border-left:2px solid #183580;padding:2px 0 2px 18px;font:italic 20px/1.45 ${serif};color:#1a1a1a">${escape(idea).replace(/\n/g, "<br>")}</td></tr></table></td></tr>`
    : ""
}
<tr><td style="padding:28px 32px 36px;font:15px/1.65 ${sans};color:#1a1a1a">Please let me know what is possible, and what it would cost.<br><br><strong style="font-weight:500">${escape(name)}</strong>${contact.map((c) => `<br><span style="color:#6b6259">${escape(c)}</span>`).join("")}</td></tr>
<tr><td align="center" bgcolor="#0a1842" style="background:#0a1842;padding:18px 24px;font:12px/1.5 ${sans};color:#c9cede">Bifrost Jewellery &nbsp;&#10022;&nbsp; Natural and lab-grown diamonds</td></tr>
</table></td></tr></table></body></html>`;

  return { subject, text, html };
}
