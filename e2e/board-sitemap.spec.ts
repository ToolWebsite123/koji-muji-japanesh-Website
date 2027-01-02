import { expect, test } from "@playwright/test";

// /post and /voice: while the board has no public items the page is
// noindex,follow AND out of sitemap.xml; once indexable it is listed.
// Both read the same counts (lib/board-indexing.ts), so whichever state
// the test database is in, the two must agree.
test("post/voice noindex state and sitemap listing always agree", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const llms = await (await request.get("/llms.txt")).text();
  for (const path of ["/post", "/voice"]) {
    const html = await (await request.get(path)).text();
    const noindex = /<meta[^>]+name="robots"[^>]+content="noindex/.test(html);
    const listed = sitemap.includes(`<loc>https://www.koimikujido-omikujido.com${path}</loc>`);
    expect(listed, `${path} listed=${listed} noindex=${noindex}`).toBe(!noindex);
    // llms.txt follows the same board gate (audit H8)
    const inLlms = llms.includes(`](https://www.koimikujido-omikujido.com${path}):`);
    expect(inLlms, `${path} llms=${inLlms} noindex=${noindex}`).toBe(!noindex);
  }
});

// X-Robots-Tag is for the workers.dev preview copy only. The local test
// host is not workers.dev, so no response here may carry it (the
// host-by-host matrix, incl. koimikujido-omikujido.com/www, is unit-tested in
// lib/host-policy.test.ts).
test("no X-Robots-Tag on a non-workers.dev host", async ({ request }) => {
  for (const path of ["/", "/post", "/voice", "/sitemap.xml"]) {
    const res = await request.get(path);
    expect(res.headers()["x-robots-tag"], path).toBeUndefined();
  }
});
