import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = {
  title: "New password | Sweet Crumbs Bakery",
  robots: { index: false },
  // Keeps the secret link from being sent to other websites.
  referrer: "no-referrer",
};

type ResetProps = Pick<PageProps<"/reset-password">, "searchParams">;

export default function ResetPasswordPage({ searchParams }: ResetProps) {
  return (
    <AuthPage title="New password">
      <Suspense fallback={<p role="status">Loading…</p>}>
        <ResetForm searchParams={searchParams} />
      </Suspense>
    </AuthPage>
  );
}

async function ResetForm({ searchParams }: ResetProps) {
  const { token, error } = await searchParams;
  if (typeof token === "string" && token && !error) {
    return <AuthForm mode="reset" token={token} />;
  }
  return (
    <>
      <p>This link doesn’t work or is too old.</p>
      <Link href="/forgot-password" className="underline">
        Get a new link
      </Link>
    </>
  );
}
