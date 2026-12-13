"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { usePageReady } from "@/lib/use-page-ready";
import { sendMessage, type ContactResult } from "@/server/contact-actions";

export function ContactForm() {
  const isReady = usePageReady();
  const openedAt = useRef(0);
  const [result, setResult] = useState<ContactResult | null>(null);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    openedAt.current = performance.now();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    setIsPending(true);
    try {
      const answer = await sendMessage({
        name: String(form.get("name")),
        email: String(form.get("email")),
        message: String(form.get("message")),
        website: String(form.get("website")),
        milliseconds: performance.now() - openedAt.current,
      });
      setResult(answer);
      if (answer.ok) element.reset();
    } catch {
      setResult({
        ok: false,
        message: "Something went wrong. Please try again.",
      });
    }
    setIsPending(false);
  }

  const fieldError = (key: string) => result?.fields?.[key]?.[0];
  const messageError = fieldError("message");

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-5"
    >
      <TextField
        id="name"
        name="name"
        label="Name"
        autoComplete="name"
        maxLength={80}
        error={fieldError("name")}
      />
      <TextField
        id="email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        maxLength={254}
        error={fieldError("email")}
      />
      <div className="flex flex-col gap-2">
        <label htmlFor="message" className="font-semibold">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          maxLength={1000}
          aria-invalid={Boolean(messageError)}
          aria-describedby={messageError ? "message-error" : undefined}
          className={`rounded-xl border bg-white px-4 py-3 ${messageError ? "border-error" : "border-tan"}`}
        />
        {messageError && (
          <p id="message-error" className="text-sm text-error">
            {messageError}
          </p>
        )}
      </div>
      <div className="hidden" aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <p
        id="contact-result"
        role="status"
        className={`empty:hidden ${result && !result.ok ? "text-error" : ""}`}
      >
        {result?.message}
      </p>
      <Button id="send" type="submit" disabled={!isReady || isPending}>
        {isPending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
