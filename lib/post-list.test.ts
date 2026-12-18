import { describe, expect, it } from "vitest";
import {
  getPublicPostPage,
  invalidatePostListCache,
  memoryPostListStore,
  parsePostPage,
  parsePostSort,
  POST_LIST_TTL_MS,
  POST_PAGE_SIZE,
  postListCacheKey,
  toPostPageData,
  type PublicPost,
} from "./post-list";

const post = (id: number): PublicPost => ({
  id,
  body: `声${id}`,
  nickname: "",
  reply: "",
  likes: 0,
  created_at: id,
});

describe("恋の声 list pagination + 60s cache", () => {
  it("page/sort parsing: only whole pages from 1, popular only when asked", () => {
    expect(parsePostPage(undefined)).toBe(1);
    expect(parsePostPage("abc")).toBe(1);
    expect(parsePostPage("0")).toBe(1);
    expect(parsePostPage("-3")).toBe(1);
    expect(parsePostPage("2")).toBe(2);
    expect(parsePostPage("99999")).toBe(500);
    expect(parsePostSort("popular")).toBe("popular");
    expect(parsePostSort("new")).toBe("new");
    expect(parsePostSort(undefined)).toBe("new");
  });

  it("the +1 row decides hasNext and is not shown", () => {
    const rows = Array.from({ length: POST_PAGE_SIZE + 1 }, (_, i) => post(i + 1));
    const data = toPostPageData(rows);
    expect(data.posts).toHaveLength(POST_PAGE_SIZE);
    expect(data.hasNext).toBe(true);
    expect(toPostPageData(rows.slice(0, POST_PAGE_SIZE)).hasNext).toBe(false);
    expect(toPostPageData([])).toEqual({ posts: [], hasNext: false });
  });

  it("cache key names sort, page and version; nothing personal in it", () => {
    expect(postListCacheKey("new", 1, 3)).toBe("https://cache.koikoto.invalid/post-list/v3/new/1");
    expect(postListCacheKey("popular", 2, 3)).toBe("https://cache.koikoto.invalid/post-list/v3/popular/2");
  });

  it("second read within 60s comes from cache; after 60s it refetches", async () => {
    let now = 1_000_000;
    const store = memoryPostListStore(() => now);
    let fetches = 0;
    const fetchRows = async () => {
      fetches += 1;
      return [post(fetches)];
    };
    const first = await getPublicPostPage("new", 1, fetchRows, store);
    const second = await getPublicPostPage("new", 1, fetchRows, store);
    expect(first.posts[0].id).toBe(1);
    expect(second.posts[0].id).toBe(1);
    expect(fetches).toBe(1);

    now += POST_LIST_TTL_MS - 1;
    await getPublicPostPage("new", 1, fetchRows, store);
    expect(fetches).toBe(1);

    now += 1;
    const third = await getPublicPostPage("new", 1, fetchRows, store);
    expect(third.posts[0].id).toBe(2);
    expect(fetches).toBe(2);
  });

  it("sort and page are cached separately", async () => {
    const store = memoryPostListStore();
    let fetches = 0;
    const fetchRows = async () => [post(++fetches)];
    await getPublicPostPage("new", 1, fetchRows, store);
    await getPublicPostPage("popular", 1, fetchRows, store);
    await getPublicPostPage("new", 2, fetchRows, store);
    expect(fetches).toBe(3);
    await getPublicPostPage("new", 1, fetchRows, store);
    expect(fetches).toBe(3);
  });

  it("purge: the next read after moderation is fresh, not up to 60s old", async () => {
    const store = memoryPostListStore();
    let fetches = 0;
    const fetchRows = async () => [post(++fetches)];
    await getPublicPostPage("new", 1, fetchRows, store);
    invalidatePostListCache(store);
    const after = await getPublicPostPage("new", 1, fetchRows, store);
    expect(after.posts[0].id).toBe(2);
    expect(fetches).toBe(2);
  });
});
