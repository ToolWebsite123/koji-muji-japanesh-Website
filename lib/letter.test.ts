import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Kotori from "@/components/Kotori";
import LetterCard, { INK_START_MS, inkTiming } from "@/app/result/[slug]/LetterCard";
import { KIKKYO_ACCENT, KIKKYO_ORDER } from "./kikkyo";

const LINES = ["冬の街の灯りが", "ふたりの距離を", "近づけてくれる"];
const card = (kikkyo: (typeof KIKKYO_ORDER)[number], write: boolean) =>
  renderToStaticMarkup(
    createElement(LetterCard, { kikkyo, lines: LINES, to: "ゆいちゃん", date: "12月11日", taian: false, status: null, write }),
  );

describe("恋文 result card", () => {
  it("is addressed to the nickname and signed by ことり", () => {
    const html = card("daikichi", false);
    expect(html).toContain("To.");
    expect(html).toContain("ゆいちゃん");
    expect(html).toContain("ことりより");
    expect(html).toContain(KIKKYO_ACCENT.daikichi);
    // Plain view: whole lines, no per-character animation
    expect(html).not.toContain("ink-char");
    for (const l of LINES) expect(html).toContain(l);
  });

  it("writes every character in ink right after the draw, and keeps whole lines for screen readers", () => {
    const html = card("kichi", true);
    const chars = LINES.join("").length;
    expect(html.match(/class="ink-char"/g)?.length).toBe(chars);
    for (const l of LINES) expect(html).toContain(`<span class="sr-only">${l}</span>`);
    expect(html).toContain("letter-unfold");
  });

  it("ink timing stays short even for long letters", () => {
    const short = inkTiming(["あいう"]);
    const long = inkTiming(["あ".repeat(200)]);
    expect(short.step).toBe(55);
    expect(long.end).toBeLessThanOrEqual(INK_START_MS + 200 * 18 + 450);
    expect(inkTiming(LINES).end).toBeLessThan(INK_START_MS + 3200);
  });

  it("大大吉 gets the golden paper and a heart made of the letter's words; others do not", () => {
    const gold = card("daidaikichi", true);
    expect(gold).toContain("letter-paper-gold");
    expect(gold.match(/heart-word/g)?.length).toBe(22);
    for (const k of KIKKYO_ORDER.filter((k) => k !== "daidaikichi")) {
      expect(card(k, true)).not.toContain("heart-word");
    }
  });
});

describe("ことり", () => {
  it("is decoration unless it gets a label", () => {
    expect(renderToStaticMarkup(createElement(Kotori))).toContain('aria-hidden="true"');
    const named = renderToStaticMarkup(createElement(Kotori, { label: "ことり" }));
    expect(named).toContain('role="img"');
    expect(named).toContain('aria-label="ことり"');
  });

  it("has different faces and carries a letter or a feather", () => {
    const faces = ["smile", "happy", "sleepy", "worried", "surprised"] as const;
    const svgs = new Set(faces.map((mood) => renderToStaticMarkup(createElement(Kotori, { mood }))));
    expect(svgs.size).toBe(faces.length);
    expect(renderToStaticMarkup(createElement(Kotori, { carry: "feather" }))).toContain("#E2B86B");
    expect(renderToStaticMarkup(createElement(Kotori, { flying: true }))).toContain("kotori-wing");
  });
});
