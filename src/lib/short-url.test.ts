import { describe, expect, it } from "vitest";

import { originFrom, shortUrl } from "./short-url";

describe("shortUrl", () => {
  it("joins the origin and slug", () => {
    expect(shortUrl("https://skimurl.vercel.app", "abc1234")).toBe(
      "https://skimurl.vercel.app/abc1234",
    );
  });

  it("tolerates a trailing slash on the origin", () => {
    expect(shortUrl("http://localhost:3000/", "abc")).toBe(
      "http://localhost:3000/abc",
    );
  });
});

describe("originFrom", () => {
  it("prefers an explicit site URL", () => {
    expect(
      originFrom(
        new Headers({ host: "internal:3000" }),
        "https://skim.example/",
      ),
    ).toBe("https://skim.example");
  });

  it("uses the forwarded protocol and host", () => {
    expect(
      originFrom(
        new Headers({
          host: "skimurl.vercel.app",
          "x-forwarded-proto": "https",
        }),
      ),
    ).toBe("https://skimurl.vercel.app");
  });

  it("defaults to http for localhost", () => {
    expect(originFrom(new Headers({ host: "localhost:3000" }))).toBe(
      "http://localhost:3000",
    );
  });
});
