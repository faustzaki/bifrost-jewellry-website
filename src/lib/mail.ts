import "server-only";

/** Requests go to CUSTOM_EMAIL_TO through Resend. Without both settings the page offers the visitor's own mail program. */
export const canSend = () => Boolean(process.env.RESEND_API_KEY && process.env.CUSTOM_EMAIL_TO);

export async function sendToShop(mail: { subject: string; html: string; text: string; replyTo: string; key: string }) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "User-Agent": "website/1.0",
      "Idempotency-Key": mail.key,
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "Bifrost Jewellery <onboarding@resend.dev>",
      to: [process.env.CUSTOM_EMAIL_TO],
      reply_to: [mail.replyTo],
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Resend answered ${response.status}`);
}
