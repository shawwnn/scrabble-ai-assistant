import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import LastMoveIndicator from "./LastMoveIndicator";

describe("LastMoveIndicator", () => {
  it("renders the latest completed move as a compact status bar", () => {
    const html = renderToStaticMarkup(
      <LastMoveIndicator
        status={{
          kind: "last-move",
          message: "Opponent played POI for 20 points",
          turnNumber: 4,
        }}
      />,
    );

    expect(html).toContain('aria-label="Last completed move"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("Opponent played POI for 20 points");
    expect(html).toContain("min-h-10 w-full");
    expect(html).toContain("overflow-x-auto");
    expect(html).toContain("whitespace-nowrap");
  });

  it("renders the initial-turn fallback without owning turn logic", () => {
    const html = renderToStaticMarkup(
      <LastMoveIndicator
        status={{ kind: "current-turn", message: "My Turn" }}
      />,
    );

    expect(html).toContain('aria-label="Current turn"');
    expect(html).toContain("My Turn");
  });
});
