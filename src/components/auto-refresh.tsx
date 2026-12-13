"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Checks for news every 30 seconds while the page is being looked at.
export function AutoRefresh() {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 30_000);
    return () => clearInterval(timer);
  }, [router]);

  return null;
}
