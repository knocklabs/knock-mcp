import { describe, expect, it } from "vitest";

import { defaultSelectedGroupKeys } from "./tool-groups";
import { toolSelectionFromUrl } from "./tool-selection";

const url = (query: string) => new URL(`https://mcp.knock.test/mcp${query}`);

describe("toolSelectionFromUrl", () => {
  it("uses the default groups without a groups parameter", () => {
    expect(toolSelectionFromUrl(url("")).selectedGroups).toEqual(defaultSelectedGroupKeys());
  });

  it("reads comma-separated and repeated groups", () => {
    expect(toolSelectionFromUrl(url("?groups=debug,%20documentation&groups=commits"))).toEqual({
      selectedGroups: ["debug", "documentation", "commits"],
    });
  });

  it("drops unknown groups, and falls back to defaults when none are known", () => {
    expect(toolSelectionFromUrl(url("?groups=debug,nope")).selectedGroups).toEqual(["debug"]);
    expect(toolSelectionFromUrl(url("?groups=nope")).selectedGroups).toEqual(
      defaultSelectedGroupKeys(),
    );
  });

  it("sets Management API access only when code mode is selected", () => {
    expect(toolSelectionFromUrl(url("?groups=code-mode-mapi&mapi=read"))).toEqual({
      selectedGroups: ["code-mode-mapi"],
      mapiAccessMode: "read",
    });
    expect(toolSelectionFromUrl(url("?groups=code-mode-mapi")).mapiAccessMode).toBe("read_write");
    expect(toolSelectionFromUrl(url("?groups=debug&mapi=read")).mapiAccessMode).toBeUndefined();
  });
});
