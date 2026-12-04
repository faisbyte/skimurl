import { eq } from "drizzle-orm";

import { type Db } from "~/server/db";
import { users } from "~/server/db/schema";
import { credentialsSchema, type Credentials } from "~/lib/credentials";
import { hashPassword, verifyPassword } from "./password";

export { credentialsSchema, type Credentials };
export type PublicUser = { id: string; username: string };

const MESSAGES = {
  USERNAME_TAKEN: "That username is already taken.",
} as const;

export class AccountError extends Error {
  constructor(public readonly code: keyof typeof MESSAGES) {
    super(MESSAGES[code]);
    this.name = "AccountError";
  }
}

export async function registerUser(
  db: Db,
  input: Credentials,
): Promise<PublicUser> {
  const { username, password } = credentialsSchema.parse(input);

  const existing = await db.query.users.findFirst({
    where: eq(users.username, username),
    columns: { id: true },
  });
  if (existing) throw new AccountError("USERNAME_TAKEN");

  const [user] = await db
    .insert(users)
    .values({ username, passwordHash: await hashPassword(password) })
    .returning({ id: users.id, username: users.username });

  return user!;
}

/** Returns the user for valid credentials, otherwise null. Never throws on bad input. */
export async function authenticate(
  db: Db,
  input: unknown,
): Promise<PublicUser | null> {
  const parsed = credentialsSchema.safeParse(input);
  if (!parsed.success) return null;

  const user = await db.query.users.findFirst({
    where: eq(users.username, parsed.data.username),
  });
  if (!user) return null;

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);
  return valid ? { id: user.id, username: user.username } : null;
}
