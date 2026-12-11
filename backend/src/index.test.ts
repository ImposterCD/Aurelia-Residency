import { describe, expect, it } from "bun:test";
import { app } from "./index";
import { validateViewingRequest } from "./validation";

describe("validateViewingRequest", () => {
  it("accepts a valid booking payload", () => {
    const result = validateViewingRequest({
      name: "Elena Vance",
      email: "elena@example.com",
      phone: "+1 415 555 0194",
      preferredDate: "2026-12-20",
      message: "Interested in a private tour of Level 14 corner residences.",
      residence: "Solis Level 14 · Unit 14A",
    });

    expect(result.valid).toBe(true);
  });

  it("rejects invalid emails and short messages", () => {
    const badEmail = validateViewingRequest({
      name: "Elena Vance",
      email: "not-an-email",
      phone: "+1 415 555 0194",
      preferredDate: "2026-12-20",
      message: "Hello there",
    });
    expect(badEmail.valid).toBe(false);

    const shortMessage = validateViewingRequest({
      name: "Elena Vance",
      email: "elena@example.com",
      phone: "+1 415 555 0194",
      preferredDate: "2026-12-20",
      message: "Hi",
    });
    expect(shortMessage.valid).toBe(false);
  });
});

describe("Elysia HTTP routes", () => {
  it("returns ok on GET /health", async () => {
    const res = await app.handle(new Request("http://localhost/health"));
    expect(res.status).toBe(200);
    const json = (await res.json()) as { status: string; service: string };
    expect(json.status).toBe("ok");
    expect(json.service).toBe("aurelia-backend");
  });

  it("returns 400 for invalid contact request", async () => {
    const res = await app.handle(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "A",
          email: "bad",
          phone: "12",
          preferredDate: "invalid",
          message: "hi",
        }),
      })
    );
    expect(res.status).toBe(400);
  });
});
