"use server";

import { count, gte, lt } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { loginFailures } from "@/db/schema";
import {
  isCorrectPassword,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  sessionToken,
} from "@/lib/session";

// After 5 wrong passwords in 15 minutes, the login is locked until the oldest
// of them is 15 minutes old. That allows at most 480 guesses a day.
const MAX_FAILURES = 5;
const LOCK_MINUTES = 15;

export async function login(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const token = sessionToken();

  if (!token) {
    redirect("/login?error=setup");
  }

  // forget wrong passwords that are older than the lock time
  const lockStart = new Date(Date.now() - LOCK_MINUTES * 60 * 1000);
  await db.delete(loginFailures).where(lt(loginFailures.failedAt, lockStart));

  // check the lock before the password, so even the right password
  // can't be found by guessing while it's locked
  const [recent] = await db
    .select({ failures: count() })
    .from(loginFailures)
    .where(gte(loginFailures.failedAt, lockStart));
  if (recent.failures >= MAX_FAILURES) {
    redirect("/login?error=locked");
  }

  if (!isCorrectPassword(password)) {
    await db.insert(loginFailures).values({});
    redirect("/login?error=wrong");
  }

  // logged in, so start counting from zero again
  await db.delete(loginFailures);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true, // not readable from JavaScript
    secure: process.env.NODE_ENV === "production", // https only when deployed
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  redirect("/");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/login");
}
