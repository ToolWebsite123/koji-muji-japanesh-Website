import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { DAIDAIKICHI_CHANCE, DAIDAIKICHI_DAILY_LIMIT, KIKKYO_ODDS } from "@/lib/draw";
import { KIKKYO_LABEL, KIKKYO_ORDER } from "@/lib/kikkyo";
import { OG_DEFAULT } from "@/lib/og-manifest";
import { absoluteUrl } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import UpdatedDate from "./UpdatedDate";
import { Bullets, Section } from "./HomeContent";
import FaqList from "./FaqList";

// /omikuji-junban body written 2026-12-21 (PHASE 1). Facts checked against
// official shrine pages (see PROGRESS.md for the per-fact sources):
// - 神社本庁 https://www.jinjahoncho.or.jp/omairi/omikuji/
// - 警固神社 https://kegojinja.or.jp/taizen/omikujijunban/
// - 産泰神社 https://www.santai-jinja.jp/blog/omikuji-junban/
// Our own 7 levels / odds render from lib/kikkyo.ts + lib/draw.ts constants,
// never hand-typed numbers. Main keyword おみくじ順番 was given by the owner;
// keyword volume was not verified for this page.

export const JUNBAN_TITLE = "おみくじ順番｜大吉・吉・中吉・小吉・末吉の意味と読み方｜恋ことみくじ";
export const JUNBAN_DESCRIPTION =
  "おみくじ順番は全国共通ではなく、神社やお寺ごとに違います。大吉・中吉・小吉・吉・末吉・半吉・平・凶の意味、吉と中吉のちがい、凶の結び方・持ち帰り方、恋愛・待ち人の読み方をやさしく解説します。";

const ORDER_PATTERNS = [
  {
    type: "吉が2番目の型",
    order: "大吉 → 吉 → 中吉 → 小吉 → 末吉 → 凶",
    note: "神社本庁が例として挙げる並びです。",
  },
  {
    type: "中吉・小吉が吉より上の型",
    order: "大吉 → 中吉 → 小吉 → 吉 → 末吉 → 凶",
    note: "こちらもよく見かける並びです。",
  },
] as const;

const TYPE_EXAMPLES = [
  {
    count: "6種類の例",
    order: "大吉 → 吉 → 半吉 → 小吉 → 末吉 → 凶",
    note: "警固神社のおみくじの種類です。",
  },
  {
    count: "12種類の例",
    order: "大吉 → 中吉 → 小吉 → 吉 → 半吉 → 末吉 → 末小吉 → 凶 → 小凶 → 半凶 → 末凶 → 大凶",
    note: "種類が多い場合の並びの一例です。",
  },
] as const;

// 言葉としての目安。公式の定義が全国で決まっているわけではありません。
const MEANINGS = [
  ["大吉", "いちばん良い運勢。うれしい結果ですが、書かれた助言も一緒に読むのがおすすめです。"],
  ["中吉", "大吉の次くらいに良い運勢とされることが多い言葉です。"],
  ["小吉", "小さく良い運勢。どちらの型でも末吉より上に置かれます。"],
  ["吉", "良い運勢。神社によっては大吉の次、神社によっては中吉・小吉の下に置かれます。"],
  ["半吉", "吉の半分くらい、という意味の言葉です。"],
  ["末吉", "今は小さくても、あとから開いていく運勢とされます。"],
  ["末小吉", "末吉よりもさらに小さく、のちに少し開く、という位置づけの言葉です。"],
  ["平", "穏やかで平らな運勢。置かれる位置は神社によって違います。"],
  ["凶", "思うようにいかない時期を表す言葉です。未来が決まったわけではありません。"],
  ["小凶・半凶・末凶・大凶", "凶の仲間で、12種類の例では凶、小凶、半凶、末凶、大凶の順に並びます。"],
] as const;

const CONFUSED_PAIRS = [
  {
    pair: "吉と中吉",
    answer: "神社によって違います",
    note: "吉が大吉の次に来る型と、中吉・小吉が吉より上に来る型の両方があります。引いた神社やお寺の案内で確かめるのが確実です。",
  },
  {
    pair: "小吉と末吉",
    answer: "小吉が上です",
    note: "どちらの型でも、小吉は末吉より上に置かれます。末吉は「あとから開く」運勢なので、今の小ささで比べない読み方もできます。",
  },
] as const;

const SLIP_SECTIONS = [
  ["恋愛", "恋の進み方や、相手との向き合い方の助言です。結果の吉凶より、書かれた一文を自分の状況に重ねて読んでみてください。"],
  ["待ち人（待人）", "待っている人や連絡についての欄です。来る・来ないの判定としてではなく、待つ間の過ごし方のヒントとして読むのがおすすめです。"],
  ["縁談", "結婚やお付き合いなどのご縁についての欄です。"],
  ["失物", "なくし物が見つかるかどうかについての欄です。"],
  ["旅行", "旅の時期や行き先についての助言です。"],
  ["金運", "お金のめぐりについての欄です。"],
  ["病気・健康", "体調についての欄です。気になる症状があるときは、おみくじではなく病院や相談先を頼ってください。"],
  ["受験", "試験や学びについての欄です。勉強の計画を見直すきっかけにできます。"],
  ["和歌", "おみくじに添えられた歌です。全体の雰囲気や助言を、短い言葉で表しています。"],
] as const;

const FAQ = [
  {
    q: "おみくじの順番は全国で決まっていますか？",
    a: "決まっていません。全国共通の公式な順番はなく、大吉が上、凶が下という大まかな並びの中で、吉や中吉の位置などは神社やお寺によって違います。",
  },
  {
    q: "吉と中吉はどちらが上ですか？",
    a: "神社によって違います。大吉の次に吉が来る型と、中吉・小吉が吉より上に来る型の両方があるので、引いた場所の案内で確かめてください。",
  },
  {
    q: "小吉と末吉はどちらが上ですか？",
    a: "小吉が上です。どちらの型でも小吉は末吉より上に置かれます。末吉はあとから開いていく運勢とされるので、悪い結果というわけではありません。",
  },
  {
    q: "半吉・末小吉・平とは何ですか？",
    a: "半吉は吉の半分くらい、末小吉は末吉よりさらに小さく後で少し開く運勢、平は穏やかで平らな運勢を表す言葉です。平の位置は神社によって違います。",
  },
  {
    q: "凶が出たら、おみくじは結ぶべきですか？",
    a: "結んでも、持ち帰っても大丈夫です。結ぶときは木の枝ではなく、決められた結び所に結んでください。持ち帰って読み返す読み方もあります。",
  },
  {
    q: "おみくじは何回まで引いていいですか？",
    a: "回数の決まりはありません。ただ、最初に引いた結果を受け止めるのが基本とされるので、気に入らないからとすぐに引き直すのはおすすめしません。",
  },
  {
    q: "恋愛や待ち人の欄はどう読めばいいですか？",
    a: "当たる・当たらないの判定ではなく、今の自分への助言として読んでください。書かれた一文の中で、自分の状況に重なる部分をひとつ見つける読み方がおすすめです。",
  },
  {
    q: "恋ことみくじの運勢は何種類ですか？",
    a: "大大吉・大吉・中吉・小吉・吉・末吉・大凶の7種類です。大大吉は大安やイベントの日だけ、特別な条件で出ることがあります。",
  },
] as const;

const linkCls = "font-bold text-primary-text underline underline-offset-4";

export default function OmikujiJunbanContent() {
  const url = absoluteUrl("/omikuji-junban");
  const org = {
    "@type": "Organization",
    "@id": absoluteUrl("/#org"),
    name: SITE_NAME,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/icons/icon-512.png"),
    contactPoint: { "@type": "ContactPoint", url: absoluteUrl("/contact") },
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "おみくじ順番", item: url },
        ],
      },
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: "おみくじ順番 大吉から凶までの意味と読み方",
        description: JUNBAN_DESCRIPTION,
        inLanguage: "ja",
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        image: absoluteUrl(OG_DEFAULT),
        dateModified: CONTENT_UPDATED["omikuji-junban"],
        author: org,
        publisher: org,
        isPartOf: { "@id": absoluteUrl("/#website") },
      },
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
    <div className="flex flex-col gap-12 pb-10 pt-4">
      <script
        type="application/ld+json"
        // Static content from this file only (no user input)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Section id="common-order" title="おみくじの順番（よくある並び）">
        <p>
          よくある並びは、大吉がいちばん上で凶がいちばん下、その間に吉・中吉・小吉・末吉が入る形です。ただし吉の位置で、大きく2つの型に分かれます。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">型</th>
              <th scope="col">順番（良い順）</th>
              <th scope="col">ポイント</th>
            </tr>
          </thead>
          <tbody>
            {ORDER_PATTERNS.map((row) => (
              <tr key={row.type}>
                <th scope="row">{row.type}</th>
                <td data-label="順番（良い順）">{row.order}</td>
                <td data-label="ポイント">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          どちらの型でも共通しているのは、大吉が上、凶が下、そして小吉が末吉より上という点です。迷ったら、引いた神社やお寺の案内を見てください。
        </p>
      </Section>

      <Section id="no-official-order" title="全国共通の順番はありません">
        <p>
          おみくじの順番に、全国共通の公式な決まりはありません。種類の数も並びも、神社やお寺ごとに決められています。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">種類の数</th>
              <th scope="col">並びの例（良い順）</th>
              <th scope="col">ポイント</th>
            </tr>
          </thead>
          <tbody>
            {TYPE_EXAMPLES.map((row) => (
              <tr key={row.count}>
                <th scope="row">{row.count}</th>
                <td data-label="並びの例（良い順）">{row.order}</td>
                <td data-label="ポイント">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          6種類の神社もあれば、12種類ある場合もあります。同じ「吉」でも、場所によって位置が違うことがあるので、順番はその場所の案内で確かめるのが確実です。
        </p>
      </Section>

      <Section id="meanings" title="それぞれの意味（半吉・末小吉・平も）">
        <p>
          それぞれの言葉は、運勢の大きさや開き方を表す目安です。全国共通の公式な定義があるわけではないので、言葉の雰囲気として受け取ってください。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">運勢</th>
              <th scope="col">意味の目安</th>
            </tr>
          </thead>
          <tbody>
            {MEANINGS.map(([name, meaning]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td data-label="意味の目安">{meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          大吉でも凶でも、大切なのは吉凶の名前だけではなく、おみくじに書かれた内容を日々の暮らしの指針として読むことです。
        </p>
      </Section>

      <Section id="confusing-pairs" title="まちがいやすい順番（吉と中吉、小吉と末吉）">
        <p>いちばん迷いやすいのは「吉と中吉」で、答えは神社によって違います。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">比べる言葉</th>
              <th scope="col">どちらが上？</th>
              <th scope="col">理由</th>
            </tr>
          </thead>
          <tbody>
            {CONFUSED_PAIRS.map((row) => (
              <tr key={row.pair}>
                <th scope="row">{row.pair}</th>
                <td data-label="どちらが上？">{row.answer}</td>
                <td data-label="理由">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          友達と結果を見せ合うときも、引いた場所が違えば順番の型が違うことがあります。順位を競うより、書かれた助言を見せ合うほうが楽しい読み方です。
        </p>
      </Section>

      <Section id="bad-result" title="凶や末吉が出たときは">
        <p>
          凶が出ても、未来が決まったわけではありません。今は慎重に過ごす時期、という助言として受け取ってください。
        </p>
        <p>
          末吉は、あとから開いていく運勢とされます。今は小さく見えても、時間をかけて良くなっていく読み方です。凶のときも、書かれた内容の中に「気をつけること」があれば、それをひとつだけ心に留めるくらいで十分です。
        </p>
        <p>
          結果に気持ちが引っ張られてしまう日は、おみくじをしまって、温かい飲み物でも飲んで休んでください。言葉の意味を調べたくなったら
          <Link prefetch={false} href="/words" className={linkCls}>
            恋の言葉辞典
          </Link>
          も使えます。
        </p>
      </Section>

      <Section id="tie-or-keep" title="結ぶ？持ち帰る？">
        <p>おみくじは、結んでも持ち帰っても、どちらでも大丈夫です。</p>
        <Bullets
          items={[
            "結ぶときは、木の枝ではなく決められた結び所に結ぶ",
            "持ち帰って、ときどき読み返す読み方もある",
            "願いがかなったときや、一年ほどたったときに返す考え方もある",
            "良い結果も悪い結果も、結ぶ・持ち帰るの決まりは同じ",
          ]}
        />
        <p>
          持ち帰ったおみくじは、手帳やスマホケースに挟んでおくと、ふとしたときに助言を思い出せます。返すときは、引いた神社やお寺の案内に従ってください。
        </p>
      </Section>

      <Section id="draw-again" title="もう一度引いていい？">
        <p>
          引く回数に決まりはありませんが、最初に引いた結果を受け止めるのが基本とされます。
        </p>
        <p>
          気に入らない結果だからと、すぐに引き直すのはおすすめしません。少し日を置いて、気持ちが変わったときにまた引くほうが、おみくじの言葉も受け取りやすくなります。友達と一緒のときも、結果でからかわないのがやさしい楽しみ方です。
        </p>
      </Section>

      <Section id="reading-slip" title="おみくじの読み方（恋愛・待ち人）">
        <p>
          おみくじには吉凶のほかに、恋愛や待ち人など、暮らしの場面ごとの助言が書かれています。吉凶の名前より、この内容を読むことが大切とされます。
        </p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">欄</th>
              <th scope="col">読み方の目安</th>
            </tr>
          </thead>
          <tbody>
            {SLIP_SECTIONS.map(([name, guide]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td data-label="読み方の目安">{guide}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          恋愛の欄は、相手の気持ちを当てる判定ではなく、自分の向き合い方への助言として読んでください。待ち人も同じで、連絡が来る・来ないを決める言葉ではありません。書かれた一文の中で、今の自分に重なる部分をひとつ見つける読み方がおすすめです。
        </p>
      </Section>

      <Section id="our-levels" title="恋ことみくじの7つの運勢と確率">
        <p>
          恋ことみくじの運勢は、大大吉・大吉・中吉・小吉・吉・末吉・大凶の7種類で、中吉・小吉が吉より上の型です。
        </p>
        <div className="table-scroll">
          <table className="content-table">
            <thead>
              <tr>
                <th scope="col">運勢（良い順）</th>
                <th scope="col">ふだんの日</th>
                <th scope="col">大安の日</th>
              </tr>
            </thead>
            <tbody>
              {KIKKYO_ORDER.map((level) => (
                <tr key={level}>
                  <th scope="row">{KIKKYO_LABEL[level]}</th>
                  {level === "daidaikichi" ? (
                    <td data-label="出る条件" colSpan={2}>
                      大安やイベントの日だけ、{Math.round(DAIDAIKICHI_CHANCE * 100)}%の特別抽選（サイト全体で1日
                      {DAIDAIKICHI_DAILY_LIMIT}回まで）
                    </td>
                  ) : (
                    <>
                      <td data-label="ふだんの日">{KIKKYO_ODDS.normal[level]}%</td>
                      <td data-label="大安の日">{KIKKYO_ODDS.taian[level]}%</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          大安の日は大吉が出やすくなります。次の大安は
          <Link prefetch={false} href="/calendar" className={linkCls}>
            大安カレンダー
          </Link>
          で確かめられます。今日の恋みくじは
          <Link prefetch={false} href="/" className={linkCls}>
            ホーム
          </Link>
          から一日ひとつ引けます。結果は未来を約束するものではないので、楽しみながら、書かれた言葉を小さなヒントとして受け取ってください。
        </p>
      </Section>

      <Section id="faq" title="よくある質問">
        <p>おみくじの順番について、よく聞かれる質問をまとめました。</p>
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="omikuji-junban" />
    </div>
  );
}
