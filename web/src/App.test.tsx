import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";
import { COLORS, halfWidth, inTree, ITEMS, STRINGS } from "./game/art";
import { words } from "./words";

describe("App", () => {
  it("opens straight on the tree", () => {
    render(<App />);
    expect(screen.getByRole("img", { name: words.scene })).toBeTruthy();
  });

  it("explains how to play", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /game rules/i }));
    for (const r of words.rules) expect(screen.getByText(r.heading)).toBeTruthy();
  });
});

describe("tree", () => {
  it("is narrow at the tip and wide at the bottom", () => {
    expect(halfWidth(100)).toBeLessThan(halfWidth(900));
    expect(inTree(0, 500)).toBe(true);
    expect(inTree(400, 100)).toBe(false);
  });

  it("has baubles, a star, lights and colours", () => {
    const cats = Object.values(ITEMS).map((i) => i.cat);
    expect(cats.filter((c) => c === "ball").length).toBeGreaterThan(4);
    expect(cats).toContain("top");
    expect(Object.values(STRINGS).some((s) => "light" in s && s.light)).toBe(true);
    expect(COLORS.length).toBeGreaterThan(6);
  });
});
