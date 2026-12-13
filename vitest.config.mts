import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    // Tests never use the real database or real keys.
    env: { DATABASE_URL: "", RAZORPAY_KEY_SECRET: "", TZ: "Asia/Kolkata" },
    restoreMocks: true,
  },
});
