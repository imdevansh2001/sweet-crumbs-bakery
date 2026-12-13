import type { ReactNode } from "react";

type AuthPageProps = { title: string; children: ReactNode };

export function AuthPage({ title, children }: AuthPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-12">
      <h1 className="font-display text-4xl font-bold">{title}</h1>
      {children}
    </main>
  );
}
