import Link from "next/link";
import { getRokuyo, getUpcomingTaian, shiftMonth } from "@/lib/calendar";
import { KIKKYO_ODDS } from "@/lib/draw";
import { addDays, daysBetween } from "@/lib/time";
import { Section } from "./HomeContent";

// /calendar page body supplied by the owner (2026-12-20), checked against the
// code: today's rokuyo + countdown render at the top of the page, the calendar
// marks today and 大安（大吉UP）, odds come from KIKKYO_ODDS in lib/draw.ts,
// 大大吉 can appear on 大安/event days, and 一粒万倍日 etc. are not displayed.
// The 今月と来月の大安 table and the gap example are generated from
// lib/calendar.ts every day, never hardcoded dates.

const FAQ = [
  {
    q: "次の大安はいつですか？",
    a: "このページのいちばん上の「次の大安まで あと◯日」と、「これからの大安」の一覧で確かめられます。一覧は毎日自動で更新されます。",
  },
  {
    q: "大安は1か月に何回ありますか？",
    a: "多くの月は5回前後です。旧暦の月が変わる日に順番がずれるため、月によって回数が変わります。",
  },
  {
    q: "大安が2日続くことはありますか？",
    a: "あります。旧暦の月初めに六曜の順番がリセットされるため、同じ六曜が続くように見える日があります。",
  },
  {
    q: "大安の日の恋みくじは大吉しか出ませんか？",
    a: `大吉は${KIKKYO_ODDS.taian.daikichi}%に上がりますが、ほかの運勢も出ます。大凶も${KIKKYO_ODDS.taian.daikyo}%の確率で出ます。`,
  },
  {
    q: "仏滅に告白されて付き合いました。大丈夫ですか？",
    a: "大丈夫です。六曜で恋の行方が決まるわけではありません。ふたりで過ごす時間を大切にしてください。",
  },
  {
    q: "六曜に根拠はありますか？",
    a: "科学的な根拠はなく、昔から伝わる目安です。明治時代には暦に載せることが禁止されたこともありますが、今も多くのカレンダーに書かれています。",
  },
  {
    q: "一粒万倍日や不成就日も表示されますか？",
    a: "表示していません。恋ことみくじの大安カレンダーは、六曜と大安、恋みくじのとくべつな日を表示しています。",
  },
] as const;

const ROKUYO_ROWS = [
  ["先勝", "せんしょう", "午前中", "迷ったら早めに動くと流れをつかみやすい日", "午前中が吉とされる日"],
  ["友引", "ともびき", "朝と夕方以降", "友だちを交えた約束や、夕方からのデート向きの日", "朝と夕方以降が吉とされる日"],
  ["先負", "せんぶ", "午後", "午前はゆっくり、午後から動くのが安心な日", "午後が吉とされる日"],
  ["仏滅", "ぶつめつ", "一日を通して控えめ", "立ち止まって気持ちを整える日", "一日を通して控えめに過ごすとされる日"],
  ["大安", "たいあん", "一日中", "告白や新しい約束など、一歩を出しやすい日", "一日中よいとされる、六曜でいちばん縁起がよい日"],
  ["赤口", "しゃっこう", "正午ごろ（11時から13時ごろ）", "朝夕は言葉に気をつけ、昼に話すのがよい日", "正午ごろ（11時から13時ごろ）だけが吉とされる日"],
] as const;

const YOIKOTO_ROWS = [
  ["結婚式・入籍", "ふたりの門出を縁起のよい日にしたい", "大安は人気なので、式場の予約は早めに"],
  ["引越し", "新しい生活を安心して始めたい", "人気の日は料金が上がりやすい"],
  ["開店・新しい仕事", "順調なスタートを願う", "一粒万倍日と重なる日も好まれる"],
  ["納車", "安全に乗り始めたい", "受け取りの時間を販売店と相談する"],
  ["宝くじを買う", "縁起をかつぎたい", "寅の日や一粒万倍日と合わせる人もいる"],
  ["告白・記念日・プレゼント", "気持ちを伝える一歩を出しやすい", "相手の都合をいちばんに考える"],
] as const;

const KICHIJITSU_ROWS = [
  ["一粒万倍日", "一粒の籾が万倍にも実るように、始めたことが大きく育つとされる吉日", "月に4日から6日ほど"],
  ["天赦日", "天がすべてを赦すとされる、暦の上で最上の吉日", "1年に数回"],
  ["寅の日", "金運に縁があるとされる吉日", "12日ごと"],
  ["不成就日", "何事も成就しにくいとされる凶日", "旧暦の日付で決まる"],
] as const;

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;
const linkCls = "font-bold text-primary-text underline underline-offset-4";

// All 大安 days in a "YYYY-MM" month, from the same rokuyo logic as the calendar
function taianInMonth(ym: string): string[] {
  const [y, m] = ym.split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const days: string[] = [];
  for (let d = 1; d <= lastDay; d++) {
    const date = `${ym}-${String(d).padStart(2, "0")}`;
    if (getRokuyo(date) === "大安") days.push(date);
  }
  return days;
}

function formatDayWithWeekday(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return `${d.getUTCDate()}日（${WEEKDAYS[d.getUTCDay()]}）`;
}

function formatMonthDay(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${m}月${d}日`;
}

export default function CalendarContent({ today }: { today: string }) {
  const thisMonth = today.slice(0, 7);
  const months = [thisMonth, shiftMonth(thisMonth, 1)].map((ym) => {
    const [y, m] = ym.split("-").map(Number);
    return { label: `${y}年${m}月`, days: taianInMonth(ym) };
  });
  // Live gap example: the next three 大安 days and the gaps between them
  const nextThree = getUpcomingTaian(addDays(today, 1), 3).map((t) => t.date);
  const gapExample =
    nextThree.length === 3
      ? `たとえば${formatMonthDay(nextThree[0])}の次の大安は、${daysBetween(nextThree[0], nextThree[1])}日後の${formatMonthDay(nextThree[1])}、そのあとは${daysBetween(nextThree[1], nextThree[2])}日後の${formatMonthDay(nextThree[2])}です。`
      : "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": "https://koimikujido.com/calendar#page",
        name: "大安カレンダー",
        url: "https://koimikujido.com/calendar",
        inLanguage: "ja",
        description:
          "大安カレンダー｜今日の六曜と次の大安まであと何日かがひと目でわかる六曜カレンダー。今月と来月の大安一覧、大安とは何か、六曜の意味と決まり方、大安の告白やデートの考え方までまとめました。",
        isPartOf: { "@id": "https://koimikujido.com/#website" },
        dateModified: today,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "恋ことみくじ", item: "https://koimikujido.com/" },
          { "@type": "ListItem", position: 2, name: "大安・六曜カレンダー", item: "https://koimikujido.com/calendar" },
        ],
      },
      {
        "@type": "DefinedTermSet",
        name: "六曜",
        hasDefinedTerm: ROKUYO_ROWS.map(([name, , , , description]) => ({
          "@type": "DefinedTerm",
          name,
          description,
        })),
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

      <Section id="korekara" title="大安カレンダー：今月と来月の大安">
        <p>大安カレンダーから、これからの大安を日付の順にまとめました。一覧は毎日自動で更新されます。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">年月</th>
              <th scope="col">大安の日</th>
            </tr>
          </thead>
          <tbody>
            {months.map(({ label, days }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td data-label="大安の日">{days.map(formatDayWithWeekday).join("、")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          大安は、ほぼ6日おきに来ますが、旧暦の月が変わる日に順番がずれるため、間が短くなったり長くなったりします。{gapExample}
        </p>
      </Section>

      <Section id="taian-toha" title="大安とは？">
        <p>
          大安（たいあん・だいあん）とは、六曜のなかでいちばん縁起がよいとされる日です。「大いに安し」が語源といわれ、一日中よい日とされるので、結婚式や新しいことを始める日に選ばれてきました。
        </p>
        <p>大安以外の吉日の考え方もあり、大安とほかの暦注が重なる日を気にする人もいます。恋ことみくじの大安カレンダーでは、六曜だけを表示しています。</p>
      </Section>

      <Section id="rokuyou-imi" title="六曜の意味と吉の時間帯">
        <p>六曜は、先勝・友引・先負・仏滅・大安・赤口の6つです。日によって吉とされる時間帯がちがうので、恋愛での目安と一緒にまとめました。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">六曜</th>
              <th scope="col">読み方</th>
              <th scope="col">吉とされる時間</th>
              <th scope="col">恋愛での目安</th>
            </tr>
          </thead>
          <tbody>
            {ROKUYO_ROWS.map(([name, reading, time, love]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td data-label="読み方">{reading}</td>
                <td data-label="吉とされる時間">{time}</td>
                <td data-label="恋愛での目安">{love}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>六曜は昔から言いならわされてきた目安で、科学的な根拠があるものではありません。気持ちを整えるきっかけとして、ゆるやかに使うのがおすすめです。</p>
      </Section>

      <Section id="kimarikata" title="六曜の決まり方">
        <p>
          六曜は、旧暦の月と日の組み合わせで決まります。旧暦の月の数と日の数を足して6で割った余りが0なら大安、1なら赤口、2なら先勝、3なら友引、4なら先負、5なら仏滅です。
        </p>
        <p>
          旧暦の1月1日と7月1日は先勝のように、旧暦の各月の1日の六曜は決まっています。そのため、旧暦の月が変わると順番がリセットされ、同じ六曜が2日続いたように見えることがあります。
        </p>
      </Section>

      <Section id="kyou" title="今日は大安？今日の六曜の見かた">
        <p>今日の六曜は、このページのいちばん上に日付と一緒に表示しています。カレンダーでは今日の日付に印がつき、大安の日は「大吉UP」の色で分かるようになっています。</p>
        <p>
          明日や今月の大安を知りたいときは、「これからの大安」の一覧を見てください。恋みくじは日本時間の朝4時に新しい日に切りかわるので、大安の朝4時以降に引くと大安の確率になります。
        </p>
      </Section>

      <Section id="taian-yoikoto" title="大安にするとよいこと">
        <p>大安は一日中よい日とされるため、人生の節目や新しいことを始める日に選ばれてきました。よく選ばれることと、知っておきたいポイントをまとめました。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">すること</th>
              <th scope="col">大安が選ばれる理由</th>
              <th scope="col">ポイント</th>
            </tr>
          </thead>
          <tbody>
            {YOIKOTO_ROWS.map(([what, why, point]) => (
              <tr key={what}>
                <th scope="row">{what}</th>
                <td data-label="大安が選ばれる理由">{why}</td>
                <td data-label="ポイント">{point}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          お宮参りや七五三のように神社にお参りする行事でも大安を選ぶ人はいますが、六曜は神道や仏教とは関係がないとされています。日取りは、家族や相手の予定を優先して決めて大丈夫です。
        </p>
      </Section>

      <Section id="hoka-no-kichijitsu" title="一粒万倍日・天赦日・寅の日・不成就日とは">
        <p>大安カレンダーを調べると、六曜とは別の吉日や凶日も一緒に目にします。代表的なものの意味は次のとおりです。</p>
        <table className="content-table">
          <thead>
            <tr>
              <th scope="col">名前</th>
              <th scope="col">意味</th>
              <th scope="col">回数のめやす</th>
            </tr>
          </thead>
          <tbody>
            {KICHIJITSU_ROWS.map(([name, meaning, count]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td data-label="意味">{meaning}</td>
                <td data-label="回数のめやす">{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          大安と一粒万倍日や天赦日が重なる日は、とくに縁起がよい日として選ばれることがあります。反対に、吉日と不成就日が重なる日は、吉の力が弱まると考える人もいます。
        </p>
      </Section>

      <Section id="kokuhaku" title="大安に告白やデートをしたほうがいい？">
        <p>
          大安に告白しなければうまくいかない、ということはありません。六曜はもともと結婚式などの行事で意識されてきたもので、告白やデートの日取りまで気にする人は多くありません。
        </p>
        <p>
          大安カレンダーは、迷って決められないときの「背中を押す目安」として使うのがおすすめです。「大安だから今日伝えてみよう」と思えるなら、その気持ちが一歩を出す助けになります。
        </p>
        <p>いちばん大切なのは、相手の都合と気持ちです。日にちよりも、ふたりが落ち着いて話せる時間と場所を選んでください。</p>
      </Section>

      <Section id="butsumetsu" title="仏滅や赤口のデートは悪い？">
        <p>仏滅や赤口にデートや告白をしても、関係が悪くなるという根拠はありません。六曜はもともと行事の日取りの目安なので、ふたりの気持ちのほうがずっと大切です。</p>
        <p>
          気になるときは、六曜の「吉とされる時間」を参考にしてください。赤口なら昼ごろに会う、先負なら午後から会う、というように時間を合わせるだけで気持ちが軽くなります。
        </p>
      </Section>

      <Section id="koimikuji" title="大安の日の恋みくじ">
        <p>
          大安カレンダーの大安の日は、恋ことみくじで大吉が出る割合が{KIKKYO_ODDS.normal.daikichi}%から{KIKKYO_ODDS.taian.daikichi}
          %に上がります。大安のほか、元日やバレンタインデー、七夕、クリスマスなどのとくべつな日には、めったに出ない「大大吉」に出会えることもあります。
        </p>
        <p>
          大安の朝に
          <Link href="/draw" prefetch={false} className={linkCls}>
            今日の恋みくじ
          </Link>
          を引くと、その日の言葉と次の一歩が分かります。気になる人との今日の相性は、
          <Link href="/aisho" prefetch={false} className={linkCls}>
            ふたり相性みくじ
          </Link>
          でも占えます。
        </p>
      </Section>

      <Section id="rekishi" title="六曜の歴史">
        <p>六曜は、14世紀ごろに中国から日本に伝わったとされています。広く使われるようになったのは幕末以降で、時代とともに名前や順番も変わってきました。</p>
        <p>
          明治6年（1873年）に新しい暦へ変わったとき、政府は暦注を「根拠のないもの」として暦に載せることを禁止しました。それでも六曜は民間の暦で使われ続け、今もカレンダーや結婚式の日取りで目にします。
        </p>
      </Section>

      <Section id="faq" title="よくある質問">
        <div className="grid items-start gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {FAQ.map(({ q, a }) => (
            <details key={q} className="group rounded-card border border-line bg-surface">
              <summary className="tap flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-bold leading-7 [&::-webkit-details-marker]:hidden">
                <h3 className="text-base font-bold">
                  <span className="mr-2 font-display text-primary-text">Q.</span>
                  {q}
                </h3>
                <span aria-hidden="true" className="shrink-0 text-primary-text transition-transform group-open:rotate-45">
                  ＋
                </span>
              </summary>
              <div className="border-t border-line px-4 py-4 leading-8">
                <p>{a}</p>
              </div>
            </details>
          ))}
        </div>
      </Section>
    </div>
  );
}
