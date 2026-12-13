import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

type AuthError = { status: number; code?: string; message?: string };

// Turns a login error into a short message for the customer.
export function getAuthMessage(error: AuthError) {
  if (error.status === 429) return "Too many tries. Please wait one minute.";
  if (error.status >= 500) return "Something went wrong. Please try again.";
  return error.message ?? "Something went wrong. Please try again.";
}
