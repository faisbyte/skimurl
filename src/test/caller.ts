import { type Session } from "next-auth";

import { createCaller } from "~/server/api/root";
import { type Db } from "~/server/db";

export function callerFor(
  db: Db,
  user: { id: string; username: string } | null = null,
  headers = new Headers(),
) {
  const session: Session | null = user
    ? {
        user: { id: user.id, name: user.username },
        expires: new Date(Date.now() + 60_000).toISOString(),
      }
    : null;
  return createCaller({ db, session, headers });
}
