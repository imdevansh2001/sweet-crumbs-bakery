import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";
import { getNextPage } from "@/lib/next-page";

export const metadata: Metadata = {
  title: "Create account | Sweet Crumbs Bakery",
  robots: { index: false },
};

type RegisterProps = Pick<PageProps<"/register">, "searchParams">;

export default function RegisterPage({ searchParams }: RegisterProps) {
  return (
    <AuthPage title="Create account">
      <Suspense fallback={<p role="status">Loading…</p>}>
        <RegisterContents searchParams={searchParams} />
      </Suspense>
    </AuthPage>
  );
}

async function RegisterContents({ searchParams }: RegisterProps) {
  const nextPage = getNextPage((await searchParams).next);
  return (
    <>
      <AuthForm mode="register" nextPage={nextPage} />
      <Link href={`/login?next=${nextPage}`} className="underline">
        I already have an account
      </Link>
    </>
  );
}
