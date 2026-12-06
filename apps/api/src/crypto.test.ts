import { describe, expect, it } from "vitest";
import { hashPassword, newToken, sha256Hex, verifyPassword } from "./crypto";
import { isJpeg } from "./photo";

describe("passwords", () => {
  it("verifies the right password and rejects a wrong one", async () => {
    const h = await hashPassword("correct horse", 1000);
    expect(await verifyPassword("correct horse", h.hash, h.salt, h.iterations)).toBe(true);
    expect(await verifyPassword("wrong horse", h.hash, h.salt, h.iterations)).toBe(false);
  });
  it("uses a fresh salt each time", async () => {
    const a = await hashPassword("same", 1000);
    const b = await hashPassword("same", 1000);
    expect(a.salt).not.toBe(b.salt);
    expect(a.hash).not.toBe(b.hash);
  });
});

describe("tokens", () => {
  it("are url-safe, unique and hash to 64 hex chars", async () => {
    const a = newToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(newToken()).not.toBe(a);
    expect(await sha256Hex(a)).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("isJpeg", () => {
  it("checks the magic bytes", () => {
    expect(isJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0]))).toBe(true);
    expect(isJpeg(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0]))).toBe(false);
  });
});
