"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { authClient, getAuthMessage } from "@/lib/auth-client";
import { usePageReady } from "@/lib/use-page-ready";

type AuthFormProps = {
  mode: "login" | "register" | "forgot" | "reset";
  token?: string;
  nextPage?: "/account" | "/checkout";
};

const buttonText = {
  login: "Log in",
  register: "Create account",
  forgot: "Get reset link",
  reset: "Save new password",
};

export function AuthForm({
  mode,
  token = "",
  nextPage = "/account",
}: AuthFormProps) {
  const router = useRouter();
  const isReady = usePageReady();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function send(form: FormData) {
    const read = (key: string) => String(form.get(key) ?? "");
    const email = read("email").trim();
    const password = read("password");

    if (mode === "login") return authClient.signIn.email({ email, password });
    if (mode === "register")
      return authClient.signUp.email({
        name: read("name").trim(),
        email,
        password,
      });
    if (mode === "forgot")
      return authClient.requestPasswordReset({
        email,
        redirectTo: "/reset-password",
      });
    return authClient.resetPassword({ newPassword: password, token });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setNotice("");

    if (mode === "register" && !String(form.get("name")).trim()) {
      setError("Please enter your name.");
      return;
    }
    if (form.has("repeat") && form.get("password") !== form.get("repeat")) {
      setError("The two passwords are different.");
      return;
    }

    setIsPending(true);
    try {
      const result = await send(form);
      if (result.error) {
        setError(getAuthMessage(result.error));
      } else if (mode === "forgot") {
        // Same answer for every email, so nobody can check who has an account.
        setNotice("If that email has an account, a reset link was made.");
      } else if (mode === "reset") {
        router.push("/login");
      } else {
        router.push(nextPage);
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  // "post" keeps private details out of the web address.
  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      className="flex flex-col gap-5"
    >
      {mode === "register" && (
        <TextField
          id="name"
          name="name"
          label="Name"
          autoComplete="name"
          maxLength={80}
          required
        />
      )}
      {mode !== "reset" && (
        <TextField
          id="email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          maxLength={254}
          required
        />
      )}
      {mode !== "forgot" && (
        <TextField
          id="password"
          name="password"
          type="password"
          label={
            mode === "login" ? "Password" : "Password (at least 8 characters)"
          }
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={mode === "login" ? undefined : 8}
          maxLength={128}
          required
        />
      )}
      {(mode === "register" || mode === "reset") && (
        <TextField
          id="repeat"
          name="repeat"
          type="password"
          label="Type the password again"
          autoComplete="new-password"
          maxLength={128}
          required
        />
      )}
      <p id="form-error" role="alert" className="text-error empty:hidden">
        {error}
      </p>
      <p id="form-notice" role="status" className="empty:hidden">
        {notice}
      </p>
      <Button type="submit" disabled={!isReady || isPending}>
        {isPending ? "Please wait…" : buttonText[mode]}
      </Button>
    </form>
  );
}
