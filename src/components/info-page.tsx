import type { ReactNode } from "react";

export type InfoSection = { title: string; text: ReactNode };

type InfoPageProps = {
  title: string;
  sections: InfoSection[];
  isPolicy?: boolean;
  children?: ReactNode;
};

export function InfoPage({
  title,
  sections,
  isPolicy = false,
  children,
}: InfoPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-bold">{title}</h1>
      {isPolicy && (
        <p className="rounded-xl bg-blush p-4">
          This is sample text for a portfolio project. A real bakery must change
          it and ask a lawyer to check it.
        </p>
      )}
      {sections.map((section) => (
        <section key={section.title} className="flex flex-col gap-2">
          <h2 className="font-display text-2xl font-bold">{section.title}</h2>
          <div className="text-lg">{section.text}</div>
        </section>
      ))}
      {children}
    </main>
  );
}
