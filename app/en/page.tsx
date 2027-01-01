import type { Metadata } from "next";
import Link from "next/link";
import { withSeo } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata: Metadata = withSeo("/en", {
  title: "Koi-Mikuji: Free Japanese Love Fortune | Koikoto Mikuji",
  description:
    "Koikoto Mikuji is a free Japanese love fortune (koi-mikuji) site. Draw one fortune a day, matched to 17 love situations, with 427 original messages. No sign-up.",
});

export default function EnglishPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-4 pb-10 pt-8 md:px-8" lang="en">
      <h1 className="font-display text-3xl font-extrabold">Koi-Mikuji: a free Japanese love fortune</h1>
      <p>
        Koikoto Mikuji is a free Japanese love fortune site. A koi-mikuji is an
        omikuji (fortune slip) focused only on love. You draw one fortune a
        day, and the message is matched to your situation, such as a crush,
        waiting for a reply, long distance, or hoping to get back together.
      </p>
      <h2 className="font-display text-2xl font-bold">How it works</h2>
      <ul className="list-disc pl-6 leading-8">
        <li>427 original messages across 17 love situations</li>
        <li>Fortune levels from great blessing to great curse, drawn by fixed odds</li>
        <li>One draw a day, resetting at 4:00 a.m. Japan time</li>
        <li>Free, no sign-up, no payment</li>
        <li>Results are for enjoyment, not a prediction</li>
      </ul>
      <p>
        The site itself is in Japanese. Start with{" "}
        <Link href="/draw" prefetch={false}>today&apos;s love fortune</Link> or
        browse <Link href="/tools" prefetch={false}>all free tools</Link>,
        including compatibility, love-type diagnosis, tarot, and zodiac love
        rankings.
      </p>
    </div>
  );
}
