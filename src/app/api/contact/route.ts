import { createHmac } from "node:crypto";
import type { Where } from "payload";
import { validate, type Fields } from "@/components/sections/contact/validate";
import { payload } from "@/lib/payload";

// 5000 characters of Bangla are about 15 KB, more when a client escapes them as \uXXXX.
const MAX_BODY = 32 * 1024;
const PER_SENDER_HOUR = 3;
// The free EmailJS plan allows 200 requests a month; 6 x 31 = 186.
const EMAILS_PER_DAY = 6;

const reply = (status: number, body: object = {}) => Response.json(body, { status });

const since = (ms: number): Where => ({
  createdAt: { greater_than: new Date(Date.now() - ms).toISOString() },
});

async function count(where: Where) {
  return (await payload.count({ collection: "messages", where })).totalDocs;
}

/** Null once the body passes the cap, whatever Content-Length claimed. */
async function readBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks).toString("utf8");
    size += value.length;
    if (size > MAX_BODY) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
}

// Vercel overwrites x-forwarded-for, so it can be trusted there and nowhere else.
// shortcut: elsewhere (or with Vercel's system variables switched off) every visitor shares one
// bucket; read the proxy's own header if the site moves off Vercel.
function senderHash(request: Request) {
  const ip = process.env.VERCEL
    ? request.headers.get("x-forwarded-for")?.split(",")[0].trim()
    : undefined;
  return createHmac("sha256", payload.secret)
    .update(`contact:${ip || "shared"}`)
    .digest("hex");
}

async function sendEmail({ name, email, message }: Fields): Promise<boolean> {
  const {
    EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID,
    EMAILJS_PUBLIC_KEY,
    EMAILJS_PRIVATE_KEY,
  } = process.env;
  if (
    !EMAILJS_SERVICE_ID ||
    !EMAILJS_TEMPLATE_ID ||
    !EMAILJS_PUBLIC_KEY ||
    !EMAILJS_PRIVATE_KEY
  ) {
    console.error("contact: email not sent (EMAILJS settings missing)");
    return false;
  }
  try {
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        accessToken: EMAILJS_PRIVATE_KEY,
        // Visitor text: the template must use {{ }}, which EmailJS escapes, never {{{ }}}.
        template_params: {
          name,
          email,
          title: "Portfolio contact form",
          time: new Date().toLocaleString("en-US", {
            timeZone: "Asia/Dhaka",
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          }),
          message,
        },
      }),
    });
    // Status only: the response text could repeat what was sent.
    if (!response.ok) console.error(`contact: email not sent (HTTP ${response.status})`);
    return response.ok;
  } catch (error) {
    console.error(
      `contact: email not sent (${error instanceof Error ? error.name : "error"})`
    );
    return false;
  }
}

/** Claims one of the day's email slots before sending, so parallel requests cannot overshoot. */
async function emailWithinCap(id: string, data: Fields) {
  const mark = (emailed: boolean) =>
    payload.update({ collection: "messages", id, data: { emailed } });

  await mark(true);
  const used = await count({
    and: [{ emailed: { equals: true } }, since(24 * 60 * 60 * 1000)],
  });
  if (used > EMAILS_PER_DAY) {
    console.warn("contact: daily email limit reached, message saved only");
    await mark(false);
  } else if (!(await sendEmail(data))) {
    await mark(false);
  }
}

export async function POST(request: Request) {
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json") return reply(415);

  let input: Record<string, unknown>;
  try {
    const text = await readBody(request);
    if (text === null) return reply(413);
    input = JSON.parse(text);
  } catch {
    return reply(400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return reply(400);

  // Trap field: a person never sees it, so answer as if all went well and keep nothing.
  if (input.referral_code) return reply(200, { ok: true });

  const { data, errors } = validate(input);
  if (Object.keys(errors).length) return reply(400, { errors });

  let id: string;
  try {
    const mine: Where = {
      and: [{ senderHash: { equals: senderHash(request) } }, since(60 * 60 * 1000)],
    };
    if ((await count(mine)) >= PER_SENDER_HOUR) return reply(429);

    const doc = await payload.create({
      collection: "messages",
      data: { ...data, emailed: false, senderHash: senderHash(request) },
    });
    id = doc.id;

    // Counting again after the insert stops parallel requests slipping past the limit. Two that
    // race for the last place may both be refused, which is the safe way round.
    if ((await count(mine)) > PER_SENDER_HOUR) {
      await payload.delete({ collection: "messages", id });
      return reply(429);
    }
  } catch (error) {
    console.error(
      `contact: not saved (${error instanceof Error ? error.name : "error"})`
    );
    return reply(500);
  }

  // The message is saved, so from here the visitor is told it was sent.
  try {
    await emailWithinCap(id, data);
  } catch (error) {
    console.error(
      `contact: email step failed (${error instanceof Error ? error.name : "error"})`
    );
  }
  return reply(200, { ok: true });
}
