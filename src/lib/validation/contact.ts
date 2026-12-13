import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .pipe(z.email("Enter a correct email address.")),
  message: z
    .string()
    .trim()
    .min(10, "Write at least 10 letters.")
    .max(1000, "Write at most 1,000 letters."),
  // People can't see this box. Only spam programs fill it in.
  website: z.string().max(200),
  // How long the form was open.
  milliseconds: z.number().nonnegative(),
});
