"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { usePageReady } from "@/lib/use-page-ready";
import type { AdminResult } from "@/server/admin-actions";

type AdminFormProps = {
  action: (form: FormData) => Promise<AdminResult>;
  button: string;
  children?: ReactNode;
  className?: string;
  // Asks this question before a step that can't be undone.
  question?: string;
  clearAfter?: boolean;
  goToProduct?: boolean;
};

export function AdminForm({
  action,
  button,
  children,
  className = "flex flex-wrap items-end gap-4",
  question,
  clearAfter = false,
  goToProduct = false,
}: AdminFormProps) {
  const router = useRouter();
  const isReady = usePageReady();
  const [result, setResult] = useState<AdminResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (question && !window.confirm(question)) return;
    const element = event.currentTarget;
    const form = new FormData(element);
    startTransition(async () => {
      try {
        const answer = await action(form);
        setResult(answer);
        if (!answer.ok) return;
        if (clearAfter) element.reset();
        if (answer.newId === "deleted") router.push("/admin/products");
        else if (goToProduct && answer.newId) {
          router.push(`/admin/products/${answer.newId}`);
        }
      } catch {
        setResult({ ok: false, message: "Something went wrong. Please try again." });
      }
    });
  }

  return (
    <form method="post" onSubmit={handleSubmit} className={className}>
      {children}
      <Button type="submit" variant="secondary" disabled={!isReady || isPending}>
        {isPending ? "Please wait…" : button}
      </Button>
      <p
        role="status"
        className={`empty:hidden ${result && !result.ok ? "text-error" : ""}`}
      >
        {result?.message}
      </p>
    </form>
  );
}
