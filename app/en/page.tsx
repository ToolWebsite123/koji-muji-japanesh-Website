import type { Metadata } from "next";
import Link from "next/link";
import { DAIDAIKICHI_CHANCE, DAIDAIKICHI_DAILY_LIMIT, KIKKYO_ODDS, REPEAT_DAYS } from "@/lib/draw";
import { KIKKYO_LABEL, KIKKYO_ORDER } from "@/lib/kikkyo";
import { organizationNode, organizationRef, withSeo } from "@/lib/seo";

export const dynamic = "force-static";

// English explainer (expanded 2027-01-02). Kept indexable with a proper
// hreflang pair instead of noindex + canonical to home: this page has
// genuinely different, useful English content (what koi-mikuji is, the
// fortune levels and their real odds), so sending its signals to the
// Japanese home would waste it and mislead English searchers. The home
// page carries the same ja/en/x-default set (hreflang needs return links),
// x-default points at the Japanese home because the tools themselves are
// Japanese. Numbers render from lib/draw.ts / lib/kikkyo.ts, never typed
// by hand, and the FAQ JSON-LD is built from the same FAQ array shown.
export const metadata: Metadata = withSeo("/en", {
  title: "Koi-Mikuji: Free Japanese Love Fortune | Koikoto Mikuji",
  description:
    "Koikoto Mikuji is a free Japanese love fortune (koi-mikuji) site. Draw one fortune a day, matched to 17 love situations, with 427 original messages. No sign-up.",
  alternates: { languages: { ja: "/", en: "/en", "x-default": "/" } },
  openGraph: { locale: "en_US" },
});

const LEVEL_EN: Record<string, string> = {
  daidaikichi: "Extra great blessing — only on taian (auspicious) and event days",
  daikichi: "Great blessing",
  chukichi: "Middle blessing",
  shokichi: "Small blessing",
  kichi: "Blessing",
  suekichi: "Future blessing — luck that opens later",
  daikyo: "Great curse — a sign to pause and reset, not a prediction",
};

const FAQ = [
  {
    q: "Is Koikoto Mikuji free?",
    a: "Yes. Every fortune and tool on the site is free, with no sign-up, no login, and no payment.",
  },
  {
    q: "How often can I draw?",
    a: "Once a day. A new fortune opens at 4:00 a.m. Japan time, wherever you live. If you open the draw again on the same day, you see the same day's result.",
  },
  {
    q: "Is the result a prediction?",
    a: "No. Results are entertainment and a gentle prompt for the day — a message, an explanation, and one small next step. They do not tell you what another person feels or what will happen.",
  },
  {
    q: "Is the site available in English?",
    a: "This page is the English guide. The fortunes and tools themselves are in Japanese, so your browser's translate feature can help while you draw.",
  },
  {
    q: "What happens to what I enter?",
    a: "There is no account. Your draw history is kept in your own browser. A nickname and love situation you choose are saved with the result so the result page can show them; gender, age group, and relationship answers are not saved on the server. Diagnosis answers on pages like the signs check and blood-type compatibility never leave your device.",
  },
];

const TOOLS = [
  { href: "/draw", name: "Daily koi-mikuji", text: "One love fortune a day, matched to your situation." },
  { href: "/kataomoi", name: "Crush fortune", text: "The daily draw with “I have a crush” already selected." },
  { href: "/fukuen", name: "Getting-back-together fortune", text: "The daily draw for days when you hope to reunite." },
  { href: "/enkyori", name: "Long-distance fortune", text: "The daily draw for couples who cannot meet often." },
  { href: "/aisho", name: "Compatibility mikuji", text: "Two nicknames show today's compatibility." },
  { href: "/ketsueki", name: "Blood-type compatibility", text: "All 10 blood-type pair readings; your choice is never sent." },
  { href: "/signs", name: "Signs check", text: "10 yes/no questions count the signs that someone likes you." },
  { href: "/love-type", name: "Love-type diagnosis", text: "12 questions sort you into one of 8 love types." },
  { href: "/tarot", name: "Love tarot", text: "The 22 major arcana, one-card and three-card draws." },
  { href: "/tanjoubi", name: "Birthday fortune", text: "Your zodiac sign's love tendency from month and day only." },
  { href: "/shinnen", name: "New Year mikuji", text: "One draw a year, with a 12-month love calendar." },
  { href: "/ema", name: "Love ema wall", text: "Write a wish on a wooden plaque; published after a check." },
] as const;

const linkCls = "font-bold text-primary-text underline underline-offset-4";
const h2Cls = "font-display text-2xl font-extrabold";

export default function EnglishPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: "Koi-Mikuji: a free Japanese love fortune",
        url: "https://www.koimikujido-omikujido.com/en",
        inLanguage: "en",
        dateModified: "2027-01-02",
        author: organizationRef(),
        publisher: organizationRef(),
      },
      organizationNode(),
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };
  return (
    <article
      lang="en"
      className="mx-auto flex w-full max-w-[960px] flex-col gap-8 px-4 pb-10 pt-8 leading-8 md:px-8"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="flex flex-col gap-3">
        <h1 className="font-display text-3xl font-extrabold md:text-4xl">
          Koi-Mikuji: a free Japanese love fortune
        </h1>
        <p>
          Koikoto Mikuji is a free Japanese love fortune site. A <em>koi-mikuji</em> is an{" "}
          <em>omikuji</em> — the paper fortune slip drawn at Japanese shrines — focused only on
          love. Here you draw one fortune a day, and the message is matched to your situation,
          such as a crush, waiting for a reply, a long-distance relationship, or hoping to get
          back together. There are 427 original messages across 17 love situations, each with an
          explanation and one small next step for the day. No sign-up, no payment.
        </p>
        <p>
          <Link href="/draw" prefetch={false} className={linkCls}>
            Draw today&apos;s love fortune
          </Link>{" "}
          (in Japanese) or read how it works first.
        </p>
      </header>

      <section aria-labelledby="what-is" className="flex flex-col gap-3">
        <h2 id="what-is" className={h2Cls}>
          What is an omikuji?
        </h2>
        <p>
          At a shrine in Japan, visitors often draw an omikuji: a paper slip that grades your
          luck — from great blessing down to great curse — and adds short advice on topics like
          work, travel, and love. People keep a good slip as a charm, and a bad one is often tied
          at the shrine so the bad luck stays behind. A koi-mikuji keeps only the love part, so
          the whole message speaks to your relationship instead of one line among many.
        </p>
        <p>
          Koikoto Mikuji follows the same spirit online: one draw a day, a clear fortune level,
          and words written to steady your feelings rather than to predict the future.
        </p>
      </section>

      <section aria-labelledby="how" className="flex flex-col gap-3">
        <h2 id="how" className={h2Cls}>
          How the daily draw works
        </h2>
        <ol className="list-decimal pl-6">
          <li>Open the draw and pick your love situation — 17 options, from “I have a crush” to “long-distance relationship”. Answers you would rather skip can stay secret.</li>
          <li>Open your love letter to see the fortune level, the message, its explanation, and today&apos;s next step, plus a lucky action, color, and time.</li>
          <li>Save the result as an image, share it, or simply come back tomorrow. A new fortune opens at 4:00 a.m. Japan time, and the same message never repeats within {REPEAT_DAYS} days.</li>
        </ol>
        <p>
          The fortune level is drawn by fixed odds, shown below — the same table the Japanese{" "}
          <Link href="/about-mikuji" prefetch={false} className={linkCls}>
            how-it-works page
          </Link>{" "}
          publishes. On <em>taian</em>, the most auspicious day of the traditional six-day
          calendar cycle, great blessing becomes much more likely.
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">Level</th>
              <th scope="col">Meaning</th>
              <th scope="col">Normal day</th>
              <th scope="col">Taian day</th>
            </tr>
          </thead>
          <tbody>
            {KIKKYO_ORDER.map((level) => (
              <tr key={level}>
                <th scope="row">{KIKKYO_LABEL[level]}</th>
                <td data-label="Meaning">{LEVEL_EN[level]}</td>
                <td data-label="Normal day">
                  {level === "daidaikichi" ? "Special days only" : `${KIKKYO_ODDS.normal[level]}%`}
                </td>
                <td data-label="Taian day">
                  {level === "daidaikichi" ? "Special days only" : `${KIKKYO_ODDS.taian[level]}%`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          The rarest level, {KIKKYO_LABEL.daidaikichi} (extra great blessing), can appear only on
          taian and event days such as Valentine&apos;s Day, Tanabata, and Christmas — a{" "}
          {Math.round(DAIDAIKICHI_CHANCE * 100)}% chance per draw, at most {DAIDAIKICHI_DAILY_LIMIT}{" "}
          times a day across the whole site.
        </p>
      </section>

      <section aria-labelledby="tools" className="flex flex-col gap-3">
        <h2 id="tools" className={h2Cls}>
          More free tools (in Japanese)
        </h2>
        <p>
          The tools themselves are in Japanese; this guide is here so you know what each one does
          before you tap. Everything is free and needs no account.
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">Tool</th>
              <th scope="col">What it does</th>
            </tr>
          </thead>
          <tbody>
            {TOOLS.map((t) => (
              <tr key={t.href}>
                <th scope="row">
                  <Link href={t.href} prefetch={false} className={linkCls}>
                    {t.name}
                  </Link>
                </th>
                <td data-label="What it does">{t.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          See{" "}
          <Link href="/tools" prefetch={false} className={linkCls}>
            all free tools
          </Link>{" "}
          for the full list, including seasonal fortunes, printable mikuji for events, and a
          Japanese love-words dictionary.
        </p>
      </section>

      <section aria-labelledby="faq" className="flex flex-col gap-3">
        <h2 id="faq" className={h2Cls}>
          Frequently asked questions
        </h2>
        <div className="grid items-start gap-3">
          {FAQ.map(({ q, a }) => (
            <details key={q} className="faq-card">
              <summary className="faq-summary">
                <span>Q. {q}</span>
                <span aria-hidden="true" className="faq-plus">
                  ＋
                </span>
              </summary>
              <p className="faq-answer">{a}</p>
            </details>
          ))}
        </div>
        <p>
          Japanese version:{" "}
          <Link href="/" prefetch={false} className={linkCls} hrefLang="ja">
            恋ことみくじ (home)
          </Link>
          . Results are for enjoyment, not a prediction — for big decisions, trust your own
          feelings and talk with the other person.
        </p>
      </section>
    </article>
  );
}
