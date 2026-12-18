import { describe, expect, it } from "vitest";
import {
  getPublicVoicePage,
  invalidateVoiceListCache,
  memoryVoiceListStore,
  parseVoicePage,
  parseVoiceSort,
  toVoicePageData,
  VOICE_LIST_TTL_MS,
  VOICE_PAGE_SIZE,
  voiceListCacheKey,
  type PublicVoice,
} from "./voice-list";

const voice = (id: number): PublicVoice => ({
  id,
  category: "feature",
  title: `声${id}`,
  body: "",
  nickname: "",
  stage: "open",
  reply: "",
  likes: 0,
  created_at: id,
});

describe("みんなの声 list pagination + 60s cache", () => {
  it("page/sort parsing: only whole pages from 1, popular is the default", () => {
    expect(parseVoicePage(undefined)).toBe(1);
    expect(parseVoicePage("abc")).toBe(1);
    expect(parseVoicePage("0")).toBe(1);
    expect(parseVoicePage("-3")).toBe(1);
    expect(parseVoicePage("2")).toBe(2);
    expect(parseVoicePage("99999")).toBe(500);
    expect(parseVoiceSort("new")).toBe("new");
    expect(parseVoiceSort("popular")).toBe("popular");
    expect(parseVoiceSort(undefined)).toBe("popular");
  });

  it("the +1 row decides hasNext and is not shown; born strip rides along", () => {
    const rows = Array.from({ length: VOICE_PAGE_SIZE + 1 }, (_, i) => voice(i + 1));
    const born = [{ id: 9, title: "完成", reply: "", likes: 3 }];
    const data = toVoicePageData(rows, born);
    expect(data.voices).toHaveLength(VOICE_PAGE_SIZE);
    expect(data.hasNext).toBe(true);
    expect(data.born).toEqual(born);
    expect(toVoicePageData(rows.slice(0, VOICE_PAGE_SIZE), []).hasNext).toBe(false);
    expect(toVoicePageData([], [])).toEqual({ voices: [], hasNext: false, born: [] });
  });

  it("cache key names sort, category, page and version; nothing personal in it", () => {
    expect(voiceListCacheKey("popular", null, 1, 3)).toBe("https://cache.koikoto.invalid/voice-list/v3/popular/all/1");
    expect(voiceListCacheKey("new", "design", 2, 3)).toBe("https://cache.koikoto.invalid/voice-list/v3/new/design/2");
  });

  it("second read within 60s comes from cache; after 60s it refetches", async () => {
    let now = 1_000_000;
    const store = memoryVoiceListStore(() => now);
    let fetches = 0;
    const fetchData = async () => {
      fetches += 1;
      return { rows: [voice(fetches)], born: [] };
    };
    const first = await getPublicVoicePage("popular", null, 1, fetchData, store);
    const second = await getPublicVoicePage("popular", null, 1, fetchData, store);
    expect(first.voices[0].id).toBe(1);
    expect(second.voices[0].id).toBe(1);
    expect(fetches).toBe(1);

    now += VOICE_LIST_TTL_MS - 1;
    await getPublicVoicePage("popular", null, 1, fetchData, store);
    expect(fetches).toBe(1);

    now += 1;
    const third = await getPublicVoicePage("popular", null, 1, fetchData, store);
    expect(third.voices[0].id).toBe(2);
    expect(fetches).toBe(2);
  });

  it("sort, category and page are cached separately", async () => {
    const store = memoryVoiceListStore();
    let fetches = 0;
    const fetchData = async () => ({ rows: [voice(++fetches)], born: [] });
    await getPublicVoicePage("popular", null, 1, fetchData, store);
    await getPublicVoicePage("new", null, 1, fetchData, store);
    await getPublicVoicePage("popular", "design", 1, fetchData, store);
    await getPublicVoicePage("popular", null, 2, fetchData, store);
    expect(fetches).toBe(4);
    await getPublicVoicePage("popular", null, 1, fetchData, store);
    expect(fetches).toBe(4);
  });

  it("purge: the next read after moderation is fresh, not up to 60s old", async () => {
    const store = memoryVoiceListStore();
    let fetches = 0;
    const fetchData = async () => ({ rows: [voice(++fetches)], born: [] });
    await getPublicVoicePage("popular", null, 1, fetchData, store);
    invalidateVoiceListCache(store);
    const after = await getPublicVoicePage("popular", null, 1, fetchData, store);
    expect(after.voices[0].id).toBe(2);
    expect(fetches).toBe(2);
  });
});
