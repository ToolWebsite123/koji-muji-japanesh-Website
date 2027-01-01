import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AdminAnalyticsChart, { layoutDailyBars } from "../components/AdminAnalyticsChart";

const data = [
  { day: "2026-12-28", count: 10 },
  { day: "2026-12-29", count: 30 },
  { day: "2026-12-30", count: 0 },
  { day: "2026-12-31", count: 20 },
];

describe("admin analytics chart layout", () => {
  it("scales bars to the max and finds total/peak", () => {
    const { bars, max, total, peak } = layoutDailyBars(data, 720, 260);
    expect(max).toBe(30);
    expect(total).toBe(60);
    expect(peak).toEqual({ day: "2026-12-29", count: 30 });
    expect(bars[1].isPeak).toBe(true);
    expect(bars[1].height).toBeGreaterThan(bars[0].height);
    expect(bars[0].height).toBeCloseTo(bars[1].height / 3);
    expect(bars[2].height).toBe(0);
    // bars stay inside the plot, left to right
    expect(bars[0].x).toBeLessThan(bars[3].x);
    expect(bars[3].x + bars[3].width).toBeLessThanOrEqual(720);
  });

  it("sanitizes bad counts to 0 instead of inventing bars", () => {
    const { bars, total } = layoutDailyBars([
      { day: "2026-12-28", count: Number.NaN },
      { day: "2026-12-29", count: -5 },
      { day: "2026-12-30", count: Number.POSITIVE_INFINITY },
    ]);
    expect(bars.map((b) => b.count)).toEqual([0, 0, 0]);
    expect(bars.every((b) => b.height === 0 && !b.isPeak)).toBe(true);
    expect(total).toBe(0);
  });

  it("handles empty data", () => {
    const { bars, max, peak } = layoutDailyBars([]);
    expect(bars).toEqual([]);
    expect(max).toBe(0);
    expect(peak).toBeNull();
  });
});

describe("admin analytics chart rendering (pure, from props)", () => {
  it("renders title, total, peak and an accessible summary + table", () => {
    const html = renderToStaticMarkup(
      createElement(AdminAnalyticsChart, { data, title: "日別の引いた回数", unit: "回" }),
    );
    expect(html).toContain("日別の引いた回数");
    expect(html).toContain("合計 60回");
    expect(html).toContain("最大は2026-12-29の30回");
    expect(html).toContain('role="img"');
    expect(html).toContain("<table");
    expect(html).toContain("12/29"); // short date label
  });

  it("renders an honest empty state", () => {
    const html = renderToStaticMarkup(createElement(AdminAnalyticsChart, { data: [] }));
    expect(html).toContain("データがまだありません");
    expect(html).not.toContain("<svg");
  });
});
