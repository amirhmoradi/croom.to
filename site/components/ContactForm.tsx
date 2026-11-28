"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useLang } from "@/lib/i18n";
import { CONTACT_ENDPOINT } from "@/lib/brand";
import { INQUIRY_TYPES, isInquiryType, LIMITS, NEEDS_ORGANIZATION, type InquiryType } from "@/lib/contact";
import { AlertIcon, ChevronIcon, CircleCheckIcon } from "@/components/icons";

function newSum(): [number, number] {
  return [Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 10) + 1];
}

const field =
  "w-full rounded-xl border border-line bg-sheet px-4 py-3 text-base text-ink placeholder:text-ink-2/70 transition-colors focus:border-link focus:outline-none focus:ring-2 focus:ring-link/30";
const label = "mb-2 block text-sm font-semibold text-ink";

/**
 * The contact form: the fields, the list of kinds, the limits and the sum
 * check of the previous site, sent as JSON to the project's relay. It sends
 * what the visitor typed and the time, and nothing else (see the privacy
 * page): no cookie, no identifier, no details about the browser.
 */
export default function ContactForm() {
  const { t } = useLang();
  const c = t.contact;
  const [type, setType] = useState<InquiryType | "">("");
  // The sum is drawn after mount: the page is prerendered, and a number chosen
  // at build time would be the same for everyone.
  const [sum, setSum] = useState<[number, number] | null>(null);
  const [answer, setAnswer] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    setSum(newSum());
    // "?type=technical" preselects the kind of message, as on the previous site.
    const wanted = new URLSearchParams(window.location.search).get("type");
    if (isInquiryType(wanted)) setType(wanted);
  }, []);

  const needsOrganization = type !== "" && NEEDS_ORGANIZATION.includes(type);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();

    if (!sum || Number.parseInt(answer, 10) !== sum[0] + sum[1]) {
      setState("error");
      setError(c.errorCheck);
      setSum(newSum());
      setAnswer("");
      return;
    }

    setState("sending");
    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        referrerPolicy: "no-referrer",
        body: JSON.stringify({
          name: text("name"),
          email: text("email"),
          inquiryType: type,
          organization: text("organization") || null,
          subject: text("subject"),
          message: text("message"),
          timestamp: new Date().toISOString(),
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      setType("");
      setState("sent");
    } catch {
      setState("error");
      setError(c.errorGeneric);
    }
    setSum(newSum());
    setAnswer("");
  }

  const star = (
    <span className="text-go" title={c.required} aria-label={c.required}>
      {" "}
      *
    </span>
  );

  return (
    <form onSubmit={submit} className="mt-10 flex flex-col gap-6 rounded-3xl border border-line bg-sheet p-6 sm:p-10">
      <div>
        <label htmlFor="contact-name" className={label}>
          {c.name}
          {star}
        </label>
        <input id="contact-name" name="name" type="text" required maxLength={LIMITS.name} autoComplete="name" placeholder={c.namePlaceholder} className={field} />
      </div>

      <div>
        <label htmlFor="contact-email" className={label}>
          {c.email}
          {star}
        </label>
        <input id="contact-email" name="email" type="email" required maxLength={LIMITS.email} autoComplete="email" dir="ltr" placeholder={c.emailPlaceholder} className={`${field} rtl:text-right`} />
      </div>

      <div>
        <label htmlFor="contact-type" className={label}>
          {c.type}
          {star}
        </label>
        <select
          id="contact-type"
          name="inquiryType"
          required
          value={type}
          onChange={(e) => setType(e.target.value as InquiryType | "")}
          className={field}
        >
          <option value="">{c.typePlaceholder}</option>
          {INQUIRY_TYPES.map((v) => (
            <option key={v} value={v}>
              {c.types[v]}
            </option>
          ))}
        </select>
      </div>

      {needsOrganization && (
        <div>
          <label htmlFor="contact-organization" className={label}>
            {c.organization}
            {star}
          </label>
          <input id="contact-organization" name="organization" type="text" required maxLength={LIMITS.organization} autoComplete="organization" placeholder={c.organizationPlaceholder} className={field} />
        </div>
      )}

      <div>
        <label htmlFor="contact-subject" className={label}>
          {c.subject}
          {star}
        </label>
        <input id="contact-subject" name="subject" type="text" required maxLength={LIMITS.subject} placeholder={c.subjectPlaceholder} className={field} />
      </div>

      <div>
        <label htmlFor="contact-message" className={label}>
          {c.message}
          {star}
        </label>
        <textarea id="contact-message" name="message" required rows={6} maxLength={LIMITS.message} placeholder={c.messagePlaceholder} className={`${field} resize-y`} />
      </div>

      <div className="rounded-2xl border border-line bg-paper p-4">
        <label htmlFor="contact-check" className={label}>
          {/* Empty until the sum is drawn, after mount. */}
          {sum ? c.check(sum[0], sum[1]) : "\u00a0"}
          {star}
        </label>
        <input
          id="contact-check"
          name="check"
          type="text"
          inputMode="numeric"
          required
          autoComplete="off"
          maxLength={3}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder={c.checkPlaceholder}
          className={field}
        />
        <p className="mt-2 text-xs text-ink-2">{c.checkHelp}</p>
      </div>

      <div>
        <button
          type="submit"
          disabled={state === "sending" || !sum}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-go px-6 py-3 font-semibold text-white transition-colors hover:bg-go-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-go focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {state === "sending" ? c.sending : c.submit}
          {state !== "sending" && <ChevronIcon direction="right" className="h-4 w-4 shrink-0" />}
        </button>
        <p className="mt-3 text-center text-sm text-ink-2 text-pretty">{c.note}</p>
      </div>

      {/* Announced to screen readers when it changes. */}
      <div aria-live="polite">
        {state === "sent" && (
          <div className="flex items-start gap-3 rounded-2xl border border-green-700/25 bg-green-700/5 p-4 text-green-900">
            <CircleCheckIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">{c.successTitle}</p>
              <p className="mt-0.5 text-sm">{c.successBody}</p>
            </div>
          </div>
        )}
        {state === "error" && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-amber-600/40 bg-amber-500/10 p-4 text-amber-900">
            <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">{c.errorTitle}</p>
              <p className="mt-0.5 text-sm">{error}</p>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
