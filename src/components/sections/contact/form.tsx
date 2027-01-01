"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { LIMITS, validate, type Errors, type Fields } from "./validate";
import styles from "./contact.module.css";

type Result = "sent" | "limit" | "failed";

const MESSAGES: Record<Result, string> = {
  sent: "Thanks, your message has been sent.",
  limit:
    "You have sent 3 messages in the last hour. Please try again later, or reach me on",
  failed:
    "Your message was not sent. Your text is still here, so try again or reach me on",
};

const order = (i: number) => ({ "--i": i }) as CSSProperties;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Animates its height open and shut, keeping the last text while it closes. */
function Slot({
  id,
  text,
  children,
}: {
  id?: string;
  text?: string;
  children?: React.ReactNode;
}) {
  const [kept, setKept] = useState(text);
  if (text && text !== kept) setKept(text);

  return (
    <div className={`${styles.slot} text-small`} data-open={text ? "" : undefined}>
      <div>
        <p id={id}>
          {kept}
          {children}
        </p>
      </div>
    </div>
  );
}

export function ContactForm({ linkedIn }: { linkedIn?: string }) {
  const [ready, setReady] = useState(false);
  const [sending, setSending] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<{ kind: Result; open: boolean }>({
    kind: "sent",
    open: false,
  });
  const [announcement, setAnnouncement] = useState("");
  const busy = useRef(false);

  // Until then the button stays off, so the browser can never submit the form itself.
  useEffect(() => setReady(true), []);

  const close = () => setResult((last) => ({ ...last, open: false }));

  const show = (kind: Result) => {
    setResult({ kind, open: true });
    setAnnouncement(kind === "sent" ? MESSAGES.sent : `${MESSAGES[kind]} LinkedIn.`);
  };

  const reject = (form: HTMLFormElement, found: Errors) => {
    setErrors(found);
    setAnnouncement(Object.values(found).join(" "));
    const first = Object.keys(found)[0];
    (form.elements.namedItem(first) as HTMLElement | null)?.focus();
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const { errors: found } = validate(values);
    close();
    if (Object.keys(found).length) return reject(form, found);

    busy.current = true;
    setErrors({});
    setSending(true);
    setAnnouncement("Sending your message.");
    try {
      // A short floor, so the states cross-fade instead of flickering past.
      const [response] = await Promise.all([
        fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
          signal: AbortSignal.timeout(30000),
        }),
        wait(400),
      ]);
      if (response.ok) {
        show("sent");
        setClearing(true);
        await wait(250);
        form.reset();
        setClearing(false);
      } else if (response.status === 400) {
        const body = await response.json();
        if (body.errors) reject(form, body.errors);
        else show("failed");
      } else {
        show(response.status === 429 ? "limit" : "failed");
      }
    } catch {
      await wait(400);
      show("failed");
    }
    busy.current = false;
    setSending(false);
  }

  const field = (name: keyof Fields) => ({
    id: `f-${name}`,
    name,
    required: true,
    readOnly: sending,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `f-${name}-error` : undefined,
    onChange: () => {
      if (errors[name]) setErrors((last) => ({ ...last, [name]: undefined }));
      if (result.open) close();
    },
  });

  return (
    <form
      className={styles.form}
      method="post"
      noValidate
      onSubmit={submit}
      data-clearing={clearing ? "" : undefined}
    >
      <div className={styles.item} style={order(3)}>
        <label htmlFor="f-name" className="text-small font-medium">Name</label>
        <input {...field("name")} autoComplete="name" maxLength={LIMITS.name} />
        <Slot id="f-name-error" text={errors.name} />
      </div>

      <div className={styles.item} style={order(4)}>
        <label htmlFor="f-email" className="text-small font-medium">Email</label>
        <input
          {...field("email")}
          type="email"
          autoComplete="email"
          maxLength={LIMITS.email}
        />
        <Slot id="f-email-error" text={errors.email} />
      </div>

      <div className={styles.item} style={order(5)}>
        <label htmlFor="f-message" className="text-small font-medium">Message</label>
        <textarea {...field("message")} maxLength={LIMITS.message} />
        <Slot id="f-message-error" text={errors.message} />
      </div>

      {/* Trap for bots: off screen, out of the tab order and hidden from screen readers. */}
      <div className={styles.trap} aria-hidden="true">
        <label htmlFor="f-referral">Leave this empty</label>
        <input id="f-referral" name="referral_code" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={styles.item} style={order(6)}>
        <button
          className={`${styles.send} text-small font-semibold`}
          disabled={!ready}
          aria-disabled={sending || undefined}
          data-sending={sending ? "" : undefined}
        >
          <span aria-hidden={sending}>Send message</span>
          <span aria-hidden={!sending}>Sending…</span>
        </button>

        <Slot text={result.open ? MESSAGES[result.kind] : undefined}>
          {result.kind !== "sent" && (
            <> {linkedIn ? <a href={linkedIn}>LinkedIn</a> : "LinkedIn"}.</>
          )}
        </Slot>
      </div>

      <span role="status" className="sr-only">
        {announcement}
      </span>
    </form>
  );
}
