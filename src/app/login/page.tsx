import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";
import { getNextPage } from "@/lib/next-page";

export const metadata: Metadata = {
  title: "Log in | Sweet Crumbs Bakery",
  robots: { index: false },
};

type LoginProps = Pick<PageProps<"/login">, "searchParams">;

export default function LoginPage({ searchParams }: LoginProps) {
  return (
    <AuthPage title="Log in">
      <Suspense fallback={<p role="status">Loading…</p>}>
        <LoginContents searchParams={searchParams} />
      </Suspense>
    </AuthPage>
  );
}

async function LoginContents({ searchParams }: LoginProps) {
  const nextPage = getNextPage((await searchParams).next);
  return (
    <>
      <AuthForm mode="login" nextPage={nextPage} />
      <Link href="/forgot-password" className="underline">
        Forgot your password?
      </Link>
      <Link href={`/register?next=${nextPage}`} className="underline">
        Create an account
      </Link>
    </>
  );
}
