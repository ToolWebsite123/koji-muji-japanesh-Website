# AdSense readiness — 恋ことみくじ

Owner framework: AIRF 1.0. Approval is never guaranteed; official Google
policy is the authority. Verdict 2027-01-02: **DO NOT APPLY YET** until the
owner-supplied items below exist.

## Done in code
- Phased indexing: 427 repetitive /kotoba detail pages are noindex,follow and
  out of sitemap/llms.txt; core tools, columns, worry guides and the /kotoba
  list stay indexable. (Noindex alone is not a guaranteed solution.)
- Consent banner + Google Consent Mode v2 (analytics only after accept,
  ad storage denied while no ads run).
- Privacy/about/contact pages live; privacy honestly states no ads today.

## Owner must supply (never invent)
1. Real operator name/handle + public contact email for /about, /contact,
   /privacy, /terms (placeholder 「恋ことみくじ運営事務局」 today).
2. AdSense publisher ID (pub-XXXXXXXXXXXXXXXX) from her own account.
3. Official SNS URLs if created (sameAs/footer only with real URLs).

## At application time, in order
1. Add `public/ads.txt` containing exactly one line with her real ID:
   `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`
   (Do not ship a placeholder ads.txt before then — an invalid file is worse
   than none.)
2. Add the AdSense verification/ads code only from her account; extend CSP
   for Google ad domains at the same time.
3. Update privacy §(11) + /external BEFORE ads serve: name Google AdSense,
   cookies/personalised ads, opt-out links (Google Ads Settings / aboutads),
   and enable a Google-certified CMP for EEA/UK/Switzerland traffic.
4. Verify in Search Console: sitemap submitted, core pages indexed, no
   manual actions; confirm http→https and bare→www 301s live (www is canonical, owner decision 2027-01-02).
5. Apply with the www domain (www.koimikujido-omikujido.com, the canonical host); keep content publishing (columns) going
   during review. Do not click own ads or ask anyone to.
