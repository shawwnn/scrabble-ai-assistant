import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import BrandLockup from "./BrandLockup";

describe("BrandLockup", () => {
  it("keeps the logo and both title rows in one responsive group", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <BrandLockup />
      </MemoryRouter>,
    );

    expect(html).toMatch(
      /<a[^>]*aria-label="Scrabble Analyzer"[\s\S]*<img[^>]*scrabble-analyzer-logo\.png[\s\S]*SCRABBLE[\s\S]*ANALYZER[\s\S]*<\/a>/,
    );
    expect(html).toContain("text-[clamp(.9rem,5vw,1.25rem)]");
    expect(html).toContain("text-[clamp(.65rem,3.4vw,.9rem)]");
    expect(html.match(/whitespace-nowrap/g)).toHaveLength(2);
  });
});
