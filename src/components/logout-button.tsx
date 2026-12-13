"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function LogoutButton() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleLogout() {
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error();
      router.push("/login");
      router.refresh();
    } catch {
      setError("You are still logged in. Please try again.");
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button id="logout" variant="secondary" onClick={handleLogout}>
        Log out
      </Button>
      <p role="alert" className="text-error empty:hidden">
        {error}
      </p>
    </div>
  );
}
