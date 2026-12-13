"use server";

import { z } from "zod";
import { contactSchema } from "@/lib/validation/contact";
import { db } from "@/server/db";

export type ContactResult = {
  ok: boolean;
  message: string;
  fields?: Record<string, string[]>;
};

const sent = { ok: true, message: "Thank you. We got your message." };
const hour = 60 * 60_000;

export async function sendMessage(input: unknown): Promise<ContactResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please fix the boxes marked in red.",
      fields: z.flattenError(parsed.error).fieldErrors,
    };
  }
  const { website, milliseconds, ...data } = parsed.data;

  // Spam programs get the same answer, but nothing is saved.
  if (website !== "" || milliseconds < 2000) return sent;

  try {
    const isSaved = await db.$transaction(
      async (tx) => {
        // Messages wait in line, so the limits can't be skipped.
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(7301)`;
        const createdAt = { gt: new Date(Date.now() - hour) };
        const [fromPerson, fromAll] = await Promise.all([
          tx.contactMessage.count({ where: { createdAt, email: data.email } }),
          tx.contactMessage.count({ where: { createdAt } }),
        ]);
        if (fromPerson >= 3 || fromAll >= 30) return false;
        await tx.contactMessage.create({ data });
        return true;
      },
      { maxWait: 10_000, timeout: 20_000 },
    );
    return isSaved
      ? sent
      : { ok: false, message: "Too many messages. Please try again later." };
  } catch (error) {
    console.error("Message failed", error);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}
