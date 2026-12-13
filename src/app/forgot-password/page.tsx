import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = {
  title: "Forgot password | Sweet Crumbs Bakery",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthPage title="Forgot password">
      <AuthForm mode="forgot" />
      <Link href="/login" className="underline">
        Back to log in
      </Link>
    </AuthPage>
  );
}
