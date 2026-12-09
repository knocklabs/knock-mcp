import { describe, expect, it } from "vitest";

import {
  getKnockApiBaseUrl,
  getKnockControlBaseUrl,
  getKnockDashboardBaseUrl,
} from "./knock-control-url";

describe("knock-control-url", () => {
  it("strips trailing slash from base URL", () => {
    expect(getKnockControlBaseUrl({ KNOCK_CONTROL_URL: "https://control.knock.app/" })).toBe(
      "https://control.knock.app",
    );
  });

  it("uses each site's control URL", () => {
    const env = {
      KNOCK_CONTROL_URL: "https://control.knock.app",
      KNOCK_EU1_CONTROL_URL: "https://control.eu.knock-dev.app",
    };
    expect(getKnockControlBaseUrl(env, "us1")).toBe("https://control.knock.app");
    expect(getKnockControlBaseUrl(env, "eu1")).toBe("https://control.eu.knock-dev.app");
    expect(getKnockControlBaseUrl({ KNOCK_CONTROL_URL: "x" }, "eu1")).toBe(
      "https://control.eu.knock.app",
    );
  });

  it("uses each site's public API URL, defaulting to production", () => {
    expect(getKnockApiBaseUrl({ KNOCK_API_URL: "http://localhost:4000/" })).toBe(
      "http://localhost:4000",
    );
    expect(getKnockApiBaseUrl({})).toBe("https://api.knock.app");
    expect(getKnockApiBaseUrl({}, "eu1")).toBe("https://api.eu.knock.app");
    expect(getKnockApiBaseUrl({ KNOCK_EU1_API_URL: "https://api.eu.knock-dev.app/" }, "eu1")).toBe(
      "https://api.eu.knock-dev.app",
    );
  });

  it("turns dashboard links off for a site without a dashboard URL", () => {
    const env = { KNOCK_DASHBOARD_URL: "https://dashboard.knock.app/" };
    expect(getKnockDashboardBaseUrl(env, "us1")).toBe("https://dashboard.knock.app");
    expect(getKnockDashboardBaseUrl(env, "eu1")).toBeUndefined();
    expect(getKnockDashboardBaseUrl({}, "us1")).toBeUndefined();
  });
});
