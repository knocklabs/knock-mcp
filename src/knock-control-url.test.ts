import { describe, expect, it } from "vitest";

import { getKnockApiBaseUrl, getKnockControlBaseUrl } from "./knock-control-url";

describe("knock-control-url", () => {
  it("strips trailing slash from base URL", () => {
    expect(getKnockControlBaseUrl({ KNOCK_CONTROL_URL: "https://control.knock.app/" })).toBe(
      "https://control.knock.app",
    );
  });

  it("uses KNOCK_API_URL for the public API, defaulting to api.knock.app", () => {
    expect(getKnockApiBaseUrl({ KNOCK_API_URL: "http://localhost:4000/" })).toBe(
      "http://localhost:4000",
    );
    expect(getKnockApiBaseUrl({})).toBe("https://api.knock.app");
  });
});
