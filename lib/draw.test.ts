import { describe, expect, it } from "vitest";
import { getRokuyo } from "./calendar";
import { signCookie, verifyCookie } from "./cookies";
import {
  inSeason,
  isSpecialDay,
  KIKKYO_ODDS,
  matchesProfile,
  pruneRecent,
  rollDaidaikichi,
  rollNormalKikkyo,
  secureRandom,
  selectFortune,
} from "./draw";
import { FORTUNES, type Fortune, getStatusGroup, STATUS_GROUPS } from "./fortunes";
import { KIKKYO_ORDER } from "./kikkyo";
import { NEXT_STEPS } from "./next-steps";
import { checkNickname } from "./ng-words";
import { DEFAULT_PROFILE, LOVE_STATUSES } from "./profile";
import { fortuneDay } from "./time";

// Known 六曜 (checked against a published calendar): 2026-12-09 大安, 2026-12-08 先負
const TAIAN = "2026-12-09";
const NORMAL = "2026-12-08";

// Deterministic "random": cycles through evenly spaced values
function seq(n: number) {
  let i = 0;
  return () => ((i++ % n) + 0.5) / n;
}

describe("calendar", () => {
  it("knows 大安 and 先負", () => {
    expect(getRokuyo(TAIAN)).toBe("大安");
    expect(getRokuyo(NORMAL)).toBe("先負");
  });
});

describe("4:00 JST reset", () => {
  it("03:59 JST is still yesterday, 04:00 JST is today", () => {
    // 2026-12-08 03:59 JST = 2026-12-07 18:59 UTC
    expect(fortuneDay(Date.UTC(2026, 11, 7, 18, 59))).toBe("2026-12-07");
    expect(fortuneDay(Date.UTC(2026, 11, 7, 19, 0))).toBe("2026-12-08");
  });
});

describe("吉凶 chances", () => {
  // Share of each level in percent
  const shares = (day: string, n: number, random: () => number) => {
    const c: Record<string, number> = {};
    for (let i = 0; i < n; i++) {
      const k = rollNormalKikkyo(day, random);
      c[k] = (c[k] ?? 0) + 100 / n;
    }
    return c;
  };

  it("each list of odds adds up to 100", () => {
    for (const odds of Object.values(KIKKYO_ODDS)) expect(Object.values(odds).reduce((a, b) => a + b, 0)).toBe(100);
  });

  it("owner's rules: 大凶 5–10% on normal days, rarer on 大安; 大吉 about 80% on 大安", () => {
    expect(KIKKYO_ODDS.normal.daikyo).toBeGreaterThanOrEqual(5);
    expect(KIKKYO_ODDS.normal.daikyo).toBeLessThanOrEqual(10);
    expect(KIKKYO_ODDS.taian.daikyo).toBeLessThan(KIKKYO_ODDS.normal.daikyo);
    expect(KIKKYO_ODDS.taian.daikichi).toBeGreaterThanOrEqual(78);
  });

  it("the roll gives exactly these odds (evenly spaced numbers)", () => {
    for (const [day, odds] of [[NORMAL, KIKKYO_ODDS.normal], [TAIAN, KIKKYO_ODDS.taian]] as const) {
      const got = shares(day, 1000, seq(1000));
      for (const [k, p] of Object.entries(odds)) expect(got[k], `${day} ${k}`).toBeCloseTo(p, 5);
    }
  });

  it("the real random source is close to the odds (20,000 draws)", () => {
    for (const [day, odds] of [[NORMAL, KIKKYO_ODDS.normal], [TAIAN, KIKKYO_ODDS.taian]] as const) {
      const got = shares(day, 20_000, secureRandom);
      for (const [k, p] of Object.entries(odds)) expect(Math.abs(got[k] - p), `${day} ${k}`).toBeLessThan(1.5);
    }
  });
});

describe("大大吉", () => {
  it("only on 大安 or event days", () => {
    expect(isSpecialDay(TAIAN)).toBe(true);
    expect(isSpecialDay("2026-12-24")).toBe(true); // Christmas Eve
    expect(isSpecialDay(NORMAL)).toBe(false);
    expect(rollDaidaikichi(NORMAL, () => 0)).toBe(false); // even with the luckiest roll
    expect(rollDaidaikichi(TAIAN, () => 0.01)).toBe(true); // < 2%
    expect(rollDaidaikichi(TAIAN, () => 0.03)).toBe(false); // > 2%
  });
});

describe("selectFortune", () => {
  const base = { fortunes: FORTUNES, day: NORMAL, recentIds: [] as string[], random: Math.random };

  it("uses status tags: 返信待ち gets 返信待ち or general fortunes only", () => {
    const profile = { ...DEFAULT_PROFILE, status: "henshin-machi" };
    for (let i = 0; i < 200; i++) {
      const f = selectFortune({ ...base, profile, kikkyo: "daikichi" })!;
      expect(f.kikkyo).toBe("daikichi");
      expect(!f.tags.status || f.tags.status.includes("henshin-machi")).toBe(true);
    }
  });

  it("ひみつ status only gets general fortunes", () => {
    for (let i = 0; i < 100; i++) {
      const f = selectFortune({ ...base, profile: DEFAULT_PROFILE, kikkyo: "daikyo" })!;
      expect(f.tags.status).toBeUndefined();
    }
  });

  it("every love status can get every level", () => {
    for (const s of LOVE_STATUSES) {
      const profile = { ...DEFAULT_PROFILE, status: s.id };
      for (const kikkyo of KIKKYO_ORDER) {
        const f = selectFortune({ ...base, profile, kikkyo });
        expect(f?.kikkyo, `${s.id} ${kikkyo}`).toBe(kikkyo);
      }
    }
  });

  it("skips fortunes seen in the last 30 days", () => {
    const profile = { ...DEFAULT_PROFILE, status: "kataomoi" };
    // Everything in the kataomoi 大吉 pool except one was seen recently
    const pool = FORTUNES.filter((f) => f.kikkyo === "daikichi" && inSeason(f, base.day) && matchesProfile(f, profile));
    expect(pool.length).toBeGreaterThan(5);
    const keep = pool[pool.length - 1].id;
    const recentIds = pool.slice(0, -1).map((f) => f.id);
    for (let i = 0; i < 50; i++) {
      const f = selectFortune({ ...base, profile, kikkyo: "daikichi", recentIds })!;
      expect(f.id).toBe(keep);
    }
  });

  it("still returns a fortune when everything was seen recently", () => {
    const profile = { ...DEFAULT_PROFILE, status: "kataomoi" };
    const recentIds = FORTUNES.filter((f) => f.kikkyo === "daikichi").map((f) => f.id);
    expect(selectFortune({ ...base, profile, kikkyo: "daikichi", recentIds })).not.toBeNull();
  });

  it("seasonal fortune appears only in season", () => {
    const xmas = FORTUNES.find((f) => f.id === "f041")!;
    expect(inSeason(xmas, "2026-12-10")).toBe(true);
    expect(inSeason(xmas, "2026-12-26")).toBe(false);
    expect(inSeason(xmas, "2027-07-01")).toBe(false);
  });

  it("uses relation tags and falls back to 'for everyone' fortunes when no relation matches", () => {
    const custom: Fortune[] = [
      {
        id: "r1",
        kikkyo: "daikichi",
        text: ["同じクラス"],
        action_tip: "あいさつする",
        next_step: "あいさつから始める",
        lucky_color: "白",
        lucky_time: "8時台",
        tags: { relation: ["classmate"] },
        author: "admin",
      },
      {
        id: "r2",
        kikkyo: "daikichi",
        text: ["みんな向け"],
        action_tip: "深呼吸する",
        next_step: "ゆっくり深呼吸する",
        lucky_color: "さくら色",
        lucky_time: "12時台",
        tags: {},
        author: "admin",
      },
    ];
    // Matching relation can pick r1 or r2, never excluded; coworker/secret can only pick r2
    const classmateProfile = { ...DEFAULT_PROFILE, relation: "classmate" };
    const matchedIds = new Set(
      Array.from({ length: 30 }, () => selectFortune({ ...base, fortunes: custom, profile: classmateProfile, kikkyo: "daikichi" })!.id),
    );
    expect(matchedIds.has("r1")).toBe(true);

    for (const relation of ["coworker", "secret"]) {
      const p = { ...DEFAULT_PROFILE, relation };
      for (let i = 0; i < 20; i++) {
        const picked = selectFortune({ ...base, fortunes: custom, profile: p, kikkyo: "daikichi" });
        expect(picked?.id).toBe("r2");
      }
    }

    // Even if only relation-restricted fortunes exist, falls back so a fortune is still returned
    const onlyRestricted = [custom[0]];
    const fallback = selectFortune({
      ...base,
      fortunes: onlyRestricted,
      profile: { ...DEFAULT_PROFILE, relation: "online" },
      kikkyo: "daikichi",
    });
    expect(fallback?.id).toBe("r1");
  });

  it("wrap-around seasons work (12-20 → 01-07)", () => {
    const f = { season_start: "12-20", season_end: "01-07" } as Fortune;
    expect(inSeason(f, "2026-12-31")).toBe(true);
    expect(inSeason(f, "2027-01-05")).toBe(true);
    expect(inSeason(f, "2027-02-01")).toBe(false);
  });
});

describe("pruneRecent", () => {
  it("forgets fortunes older than 30 days", () => {
    const r = pruneRecent(
      [
        ["f001", "2026-11-01"],
        ["f002", "2026-11-20"],
      ],
      "2026-12-08",
    );
    expect(r).toEqual([["f002", "2026-11-20"]]);
  });

  it("merges cookie and database entries without duplicates, oldest first", () => {
    const r = pruneRecent(
      [
        ["f003", "2026-12-07"],
        ["f002", "2026-11-20"],
        ["f003", "2026-12-01"],
        ["f002", "2026-11-20"],
      ],
      "2026-12-08",
    );
    expect(r).toEqual([
      ["f002", "2026-11-20"],
      ["f003", "2026-12-07"],
    ]);
  });
});

describe("signed cookie", () => {
  const data = { d: "2026-12-08", s: "abc", r: [["f001", "2026-12-08"]] as [string, string][] };
  it("round-trips with the right secret", async () => {
    const v = await signCookie(data, "secret-1");
    expect(await verifyCookie(v, "secret-1")).toEqual(data);
  });
  it("rejects a wrong secret or an edited value", async () => {
    const v = await signCookie(data, "secret-1");
    expect(await verifyCookie(v, "secret-2")).toBeNull();
    const [body, sig] = v.split(".");
    const edited = btoa(JSON.stringify({ ...data, d: "2000-01-01" })).replace(/=+$/, "");
    expect(await verifyCookie(`${edited}.${sig}`, "secret-1")).toBeNull();
    expect(body).not.toBe(edited);
  });
});

describe("nickname check", () => {
  it("rejects bad words and allows normal names", () => {
    expect(checkNickname("しね太郎")).toBe("ng_word");
    expect(checkNickname("えっちゃん")).toBeNull();
    expect(checkNickname("ゆい")).toBeNull();
  });
});

describe("fortune data", () => {
  it("every line is at most ~12 characters, ids are unique, and kaisetsu is present (2-4 lines)", () => {
    const ids = new Set<string>();
    for (const f of FORTUNES) {
      expect(ids.has(f.id)).toBe(false);
      ids.add(f.id);
      expect(f.text.length).toBeGreaterThanOrEqual(1);
      expect(f.text.length).toBeLessThanOrEqual(3);
      for (const line of f.text) expect([...line].length).toBeLessThanOrEqual(12);
      expect(Array.isArray(f.kaisetsu)).toBe(true);
      expect(f.kaisetsu!.length).toBeGreaterThanOrEqual(2);
      expect(f.kaisetsu!.length).toBeLessThanOrEqual(4);
      if (f.kaisetsu_by_status) {
        for (const key of Object.keys(f.kaisetsu_by_status)) {
          expect(STATUS_GROUPS).toContain(key);
        }
      }
    }
  });

  it("maps statuses to status groups and loads next_steps starter data", () => {
    expect(getStatusGroup("kataomoi")).toBe("kataomoi");
    expect(getStatusGroup("kidoku-through")).toBe("henshin-machi");
    expect(getStatusGroup("enkyori")).toBe("koukaichu");
    expect(getStatusGroup("shitsuren")).toBe("fukuen");
    expect(getStatusGroup("secret")).toBeNull();
    expect(NEXT_STEPS.length).toBeGreaterThan(0);
  });
});
