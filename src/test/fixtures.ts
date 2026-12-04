import { registerUser } from "~/server/auth/accounts";
import { type Db } from "~/server/db";

export function createUser(db: Db, username = "faisal") {
  return registerUser(db, { username, password: "password123" });
}
