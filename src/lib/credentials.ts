import { z } from "zod";

export const credentialsSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Usernames need at least 3 characters.")
    .max(24, "Usernames can be at most 24 characters.")
    .regex(
      /^[a-z0-9_.-]+$/,
      "Use only letters, numbers, dots, dashes and underscores.",
    ),
  password: z
    .string()
    .min(8, "Passwords need at least 8 characters.")
    .max(128, "Passwords can be at most 128 characters."),
});

export type Credentials = z.infer<typeof credentialsSchema>;
