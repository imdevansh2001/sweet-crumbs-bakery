"use client";

import "./globals.css";

// Used only if the whole page, including the menu, can't be shown.
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en-IN">
      <body>
        <main className="mx-auto flex max-w-md flex-col items-center gap-6 px-4 py-12 text-center">
          <title>Something went wrong</title>
          <h1 className="text-4xl font-bold">Something went wrong</h1>
          <button
            type="button"
            onClick={() => retry()}
            className="min-h-12 rounded-full bg-cocoa px-6 text-cream"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
