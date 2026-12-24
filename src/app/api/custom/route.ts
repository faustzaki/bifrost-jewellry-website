import { createHash } from "node:crypto";
import { briefSchema } from "@/lib/brief-schema";
import { customEmail } from "@/lib/custom-email";
import { canSend, sendToShop } from "@/lib/mail";

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  // "website" is hidden from people. Only bots fill it in; they are told it worked.
  if (body && typeof body === "object" && "website" in body && body.website) return Response.json({ sent: true });

  const brief = briefSchema.safeParse(body);
  if (!brief.success) return fail(brief.error.issues[0].message, 400);
  if (!canSend()) return fail("Sending is not connected yet. Use your own email app instead.", 503);

  // Written again on the server and sent to the shop only, so the form cannot be used to mail strangers.
  const { subject, html, text } = customEmail(brief.data, new URL(request.url).origin);
  try {
    const key = createHash("sha256").update(text).digest("hex");
    await sendToShop({ subject, html, text, replyTo: brief.data.email, key });
  } catch (error) {
    console.error("Custom request not sent", error);
    return fail("Your request could not be sent. Please try again, or use your own email app.", 502);
  }
  return Response.json({ sent: true });
}
