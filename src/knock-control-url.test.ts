import { describe, expect, it } from "vitest";

import { getKnockApiBaseUrl, getKnockControlBaseUrl } from "./knock-control-url";

describe("knock-control-url", () => {
  const env = { KNOCK_CONTROL_URL: "https://control.knock.app/" };

  it("strips trailing slash from base URL", () => {
    expect(getKnockControlBaseUrl(env)).toBe("https://control.knock.app");
  });

  it("picks each site's public API URL, with defaults", () => {
    expect(getKnockApiBaseUrl({})).toBe("https://api.knock.app");
    expect(getKnockApiBaseUrl({}, "eu1")).toBe("https://api.eu.knock.app");
    expect(getKnockApiBaseUrl({ KNOCK_API_URL: "https://api.knock-dev.app/" })).toBe(
      "https://api.knock-dev.app",
    );
    expect(getKnockApiBaseUrl({ KNOCK_EU1_API_URL: "https://api.eu.knock-dev.app" }, "eu1")).toBe(
      "https://api.eu.knock-dev.app",
    );
  });
});
