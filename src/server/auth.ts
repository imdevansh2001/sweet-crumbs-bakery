import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { headers } from "next/headers";
import { cache } from "react";
import { db } from "@/server/db";

export const auth = betterAuth({
  appName: "Sweet Crumbs Bakery",
  // Reads the login and the customer together.
  advanced: { database: { joins: true } },
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    // After a password reset, log out every device.
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ url }) => {
      // Phase 16 adds real email. Until then, the link shows in the terminal.
      if (process.env.NODE_ENV === "development") {
        console.log(`Password reset link: ${url}`);
      } else {
        console.error("Password reset email is not set up yet.");
      }
    },
  },
  user: {
    additionalFields: {
      // "input: false" stops people from making themselves an admin.
      role: {
        type: "string",
        required: false,
        defaultValue: "CUSTOMER",
        input: false,
      },
    },
  },
  // Slows down people who try to guess passwords.
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 5 },
      "/request-password-reset": { window: 60, max: 3 },
      "/reset-password": { window: 60, max: 5 },
    },
  },
});

// One page can ask many times, but the database is read only once.
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);
