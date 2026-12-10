import { afterEach, describe, expect, it, vi } from "vitest";
import { isCorrectPassword, isValidSession, sessionToken } from "./session";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("sessionToken", () => {
  it("is null when no password is set up", () => {
    vi.stubEnv("APP_PASSWORD", "");
    expect(sessionToken()).toBeNull();
  });

  it("changes when the password changes, which logs every device out", () => {
    vi.stubEnv("APP_PASSWORD", "first");
    const first = sessionToken();
    vi.stubEnv("APP_PASSWORD", "second");

    expect(sessionToken()).not.toBe(first);
  });

  it("stays the same for the same password, so devices stay logged in", () => {
    vi.stubEnv("APP_PASSWORD", "same");
    const first = sessionToken();
    vi.stubEnv("APP_PASSWORD", "other");
    sessionToken();
    vi.stubEnv("APP_PASSWORD", "same");

    expect(sessionToken()).toBe(first);
  });

  it("never contains the password itself", () => {
    vi.stubEnv("APP_PASSWORD", "secret-password");
    expect(sessionToken()).not.toContain("secret-password");
  });
});

describe("isCorrectPassword", () => {
  it("accepts the right password and rejects a wrong one", () => {
    vi.stubEnv("APP_PASSWORD", "correct horse");

    expect(isCorrectPassword("correct horse")).toBe(true);
    expect(isCorrectPassword("wrong")).toBe(false);
  });

  it("rejects everything when no password is set up", () => {
    vi.stubEnv("APP_PASSWORD", "");
    expect(isCorrectPassword("")).toBe(false);
  });
});

describe("isValidSession", () => {
  it("accepts the cookie made from the current password", () => {
    vi.stubEnv("APP_PASSWORD", "correct horse");
    expect(isValidSession(sessionToken()!)).toBe(true);
  });

  it("rejects a missing or wrong cookie", () => {
    vi.stubEnv("APP_PASSWORD", "correct horse");

    expect(isValidSession(undefined)).toBe(false);
    expect(isValidSession("not-the-token")).toBe(false);
  });

  it("rejects every cookie when no password is set up", () => {
    vi.stubEnv("APP_PASSWORD", "");
    expect(isValidSession("anything")).toBe(false);
  });
});
