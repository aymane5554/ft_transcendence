import fs from "fs";
import jwt from "jsonwebtoken";
import prisma from "../prisma";
import { redisClient } from "../redis";

export interface payloadtype extends jwt.JwtPayload {
  user_id: string;
  purpose: string;
  role: string;
}

let pubkey: string | null = null;
function get_pubkey(): string | null {
  if (pubkey) return pubkey;
  const path = process.env.PUBLIC_KEY_EXPRESS;
  if (!path) return null;
  pubkey = fs.readFileSync(path, "utf-8");
  return pubkey;
}

export type AuthResult =
  | { ok: true; payload: payloadtype }
  | { ok: false; status: number; message: string };

const fail = (status: number, message: string): AuthResult => ({
  ok: false,
  status,
  message,
});

export async function blacklist_token(token: string, exp: number) {
  try {
    await prisma.blacklisted_tokens.upsert({
      where: { token },
      update: {},
      create: { token, expires_at: new Date(exp * 1000) },
    });
    await redisClient.set(`blacklist:${token}`, "1", { EX: 60 * 60 * 24 });
  } catch (error) {
    console.log("failed to add token to black list", error);
  }
}

export async function validate_token(token: string): Promise<AuthResult> {
  const key = get_pubkey();
  if (!key) return fail(500, "no public key");

  let payload: payloadtype;
  try {
    payload = jwt.verify(token, key, { algorithms: ["RS256"] }) as payloadtype;
  } catch {
    return fail(401, "expired or invalid token");
  }

  if (
    !payload.user_id ||
    !payload.role ||
    !payload.purpose ||
    !payload.exp ||
    !payload.iat
  ) {
    return fail(400, "invalid token");
  }
  if (payload.purpose !== "access") return fail(403, "forbidden");

  let key_exists = false;
  let changed_at_date: Date | null = null;

  try {
    key_exists = (await redisClient.exists(`blacklist:${token}`)) === 1;
    const changed_at = await redisClient.get(`change_role:${payload.user_id}`);
    if (changed_at !== null) changed_at_date = new Date(changed_at);
  } catch {
    key_exists = !!(await prisma.blacklisted_tokens.findUnique({
      where: { token },
    }));
    const user = await prisma.users.findUnique({
      where: { user_id: payload.user_id },
      select: { change_role: true },
    });
    if (!user) {
      await blacklist_token(token, payload.exp);
      return fail(401, "Unauthorized");
    }
    changed_at_date = user.change_role;
  }

  if (changed_at_date) {
    const changed_at_insec = Math.floor(changed_at_date.getTime() / 1000);
    if (changed_at_insec > payload.iat) {
      await blacklist_token(token, payload.exp);
      return fail(401, "Unauthorized");
    }
  }

  if (key_exists) return fail(401, "Unauthorized");

  return { ok: true, payload };
}
