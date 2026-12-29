import { sql } from "drizzle-orm";
import type { NextFunction, Request, Response } from "express";
import { db } from "./db/client";
import { users } from "./db/schema";

type SessionUser = { id: string; name?: string; email?: string; picture?: string };

export function requireSessionUser(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.user) {
    return res.sendStatus(401);
  }
  next();
}

const hasAdmin = sql`EXISTS (SELECT 1 FROM users WHERE role = 'admin')`;

/**
 * Saves the user of the session and returns the record.
 * While the team has no admin, the first user to arrive becomes one.
 */
export async function ensureUserRecord(sessionUser: SessionUser) {
  const profile = {
    name: sessionUser.name,
    email: sessionUser.email,
    picture: sessionUser.picture,
  };

  const [user] = await db
    .insert(users)
    .values({
      id: sessionUser.id,
      ...profile,
      role: sql`CASE WHEN ${hasAdmin} THEN 'viewer' ELSE 'admin' END`,
    })
    .onConflictDoUpdate({
      target: users.id,
      set: {
        ...profile,
        role: sql`CASE WHEN ${hasAdmin} THEN users.role ELSE 'admin' END`,
      },
    })
    .returning();

  return user;
}
