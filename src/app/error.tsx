"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

type ErrorPageProps = { error: unknown; retry: () => void };

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => console.error(error), [error]);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center gap-6 px-4 py-12 text-center">
      <h1 className="font-display text-4xl font-bold">Something went wrong</h1>
      <p className="text-lg">Please try again in a moment.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </main>
  );
}
