import { describe, expect, it } from "vitest";

import { describeVisitor } from "./visitor";

const UA = {
  chromeMac:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  safariIphone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  safariIpad:
    "Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  firefoxWin:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0",
  edgeWin:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
  chromeAndroid:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  slackbot: "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
  googlebot:
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
};

function visit(init: Record<string, string>) {
  return describeVisitor(new Headers(init));
}

describe("describeVisitor", () => {
  it.each([
    [UA.chromeMac, "desktop", "Chrome"],
    [UA.safariIphone, "mobile", "Safari"],
    [UA.safariIpad, "tablet", "Safari"],
    [UA.firefoxWin, "desktop", "Firefox"],
    [UA.edgeWin, "desktop", "Edge"],
    [UA.chromeAndroid, "mobile", "Chrome"],
  ])("classifies %s", (ua, device, browser) => {
    expect(visit({ "user-agent": ua })).toMatchObject({
      device,
      browser,
      isBot: false,
    });
  });

  it("flags crawlers and link previewers as bots", () => {
    expect(visit({ "user-agent": UA.slackbot }).isBot).toBe(true);
    expect(visit({ "user-agent": UA.googlebot }).isBot).toBe(true);
  });

  it("handles a missing user agent", () => {
    expect(visit({})).toMatchObject({
      device: "desktop",
      browser: "Other",
      isBot: false,
    });
  });

  it("keeps only the referrer's host, without www", () => {
    expect(
      visit({ referer: "https://www.twitter.com/someone/status/1?x=y" })
        .referrer,
    ).toBe("twitter.com");
  });

  it("returns a null referrer when absent or malformed", () => {
    expect(visit({}).referrer).toBeNull();
    expect(visit({ referer: "not a url" }).referrer).toBeNull();
  });

  it("reads the country from Vercel's geo header", () => {
    expect(visit({ "x-vercel-ip-country": "PK" }).country).toBe("PK");
  });

  it("ignores malformed country values", () => {
    expect(visit({ "x-vercel-ip-country": "unknown" }).country).toBeNull();
    expect(visit({}).country).toBeNull();
  });
});
