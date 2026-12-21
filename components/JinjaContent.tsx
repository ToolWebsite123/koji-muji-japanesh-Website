import Link from "next/link";
import { CONTENT_UPDATED } from "@/lib/content-dates";
import { OG_DEFAULT } from "@/lib/og-manifest";
import { absoluteUrl } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import UpdatedDate from "./UpdatedDate";
import { Bullets, Section } from "./HomeContent";
import FaqList from "./FaqList";

// /jinja body written 2026-12-21 (PHASE 4). Main keyword 縁結び神社,
// covering 恋愛おみくじ. Shrine facts checked against each shrine's
// official site on 2026-12-21 (see PROGRESS.md for per-shrine sources).
// Prices/hours are only written where the official site states them;
// everything else is left out and listed in PROGRESS.md for the owner.
// No shrine photos. No accuracy or ご利益 guarantees.

export const JINJA_TITLE =
  "縁結び神社｜恋愛おみくじが引ける神社と参拝の作法｜恋ことみくじ";
export const JINJA_DESCRIPTION =
  "縁結び神社で恋愛おみくじが引ける神社を、公式サイトで確かめた情報だけ紹介します。東京大神宮、川越氷川神社、貴船神社、恋木神社、露天神社の特徴と最寄り駅、参拝の作法、オンラインの恋みくじとの違いをやさしく解説します。";

const FAQ = [
  {
    q: "恋愛おみくじはどの神社でも引けますか？",
    a: "神社によって違います。恋愛の助言を多く載せたおみくじを用意している神社もあれば、生活全般のおみくじだけの神社もあります。出かける前に、行きたい神社の公式サイトで確かめるのが安心です。",
  },
  {
    q: "おみくじの初穂料はいくらですか？",
    a: "神社や種類によって違います。このページでは、公式サイトに書かれている金額だけを紹介しています。金額は変わることがあるので、参拝の前に公式サイトを見てください。",
  },
  {
    q: "参拝の時間とおみくじの時間は同じですか？",
    a: "同じとは限りません。境内に入れる時間と、お守りやおみくじを受けられる授与所の時間は別のことが多いです。おみくじが目当ての日は、授与所の時間を公式サイトで確かめてから出かけてください。",
  },
  {
    q: "引いたおみくじは結ぶべきですか、持ち帰るべきですか？",
    a: "どちらでも大丈夫です。境内の決められた結び所に結んでも、手帳や財布に入れて持ち帰っても構いません。大切なのは、書かれた言葉を日々の目安として読むことです。",
  },
  {
    q: "悪い結果が出たらどうすればいいですか？",
    a: "結果は、その日の言葉として受け止めて大丈夫です。恋の結果を決めるものではありません。気持ちが沈む日は、おみくじを結んで、温かい飲み物を飲んで休んでください。",
  },
  {
    q: "神社のおみくじとオンラインの恋みくじはどう違いますか？",
    a: "神社のおみくじは、その神社の境内で、参拝の流れの中で受けるものです。オンラインの恋みくじは、家から無料で引ける楽しみのための言葉です。どちらが上ということはなく、場面に合わせて楽しんでください。",
  },
  {
    q: "写真を撮ってもいいですか？",
    a: "神社によって決まりが違います。撮影が禁止されている場所や、祈祷中の撮影を控えるよう案内されている場合があります。境内の案内板と公式サイトの注意を守り、ほかの参拝者の迷惑にならないようにしてください。",
  },
  {
    q: "遠くて神社に行けないときはどうすればいいですか？",
    a: "無理に行く必要はありません。家から引ける恋みくじで、今日の言葉を受け取ることもできます。神社へは、行きたい気持ちと予定が合ったときに、ゆっくり参拝するのがおすすめです。",
  },
] as const;

const linkCls = "font-bold text-primary-text underline underline-offset-4";
const extCls = "font-bold text-primary-text underline underline-offset-4";

type Shrine = {
  id: string;
  name: string;
  area: string;
  special: string;
  slip: string;
  access: string;
  official: string;
  officialLabel: string;
};

const SHRINES: Shrine[] = [
  {
    id: "tokyo-daijingu",
    name: "東京大神宮（東京都千代田区）",
    area: "東京・飯田橋",
    special:
      "縁結びの神社として知られ、恋愛に寄せたおみくじの種類が多いのが特徴です。和紙の人形が付いた恋みくじや、歌人の恋の歌が記された縁結びみくじなど、選ぶ楽しみがあります。",
    slip: "公式サイトには、恋みくじ（恋愛の助言が多いもの）と恋人形付きが各200円、縁結びみくじが各300円、恋文みくじが200円と書かれています。授与時間は午前8時から午後7時と案内されています（2026年12月21日確認）。",
    access: "最寄り駅は飯田橋駅で、各線の駅から徒歩約5分と案内されています。",
    official: "https://www.tokyodaijingu.or.jp/ofuda_omamori",
    officialLabel: "東京大神宮 公式サイト（お神札・お守り）",
  },
  {
    id: "kawagoe-hikawa",
    name: "川越氷川神社（埼玉県川越市）",
    area: "埼玉・川越",
    special:
      "夫婦と家族の神様を祀り、古くから縁結びの神として信仰されてきた神社です。鯛の形の張り子を小さな釣り竿で釣り上げる「鯛みくじ」が名物です。",
    slip: "公式の案内では、出会い運や相性を知りたい人向けの「あい鯛みくじ」と、全体運の「一年安鯛みくじ」があり、1匹300円です。釣った鯛は縁起物として持ち帰れます。",
    access: "川越駅・本川越駅からバスで「川越氷川神社」下車すぐと案内されています。",
    official: "https://www.kawagoehikawa.jp/",
    officialLabel: "川越氷川神社 公式サイト",
  },
  {
    id: "kifune",
    name: "貴船神社（京都市左京区）",
    area: "京都・貴船",
    special:
      "水の神を祀る神社で、縁結びの結社（ゆいのやしろ）があることでも知られます。本宮では、水に浮かべると文字が現れる「水占みくじ」が引けます。",
    slip: "公式サイトのトップには、本宮の参拝時間（水占みくじを含む）として、12月1日から4月30日は6時から18時と書かれています。季節で時間が変わるため、出かける前に公式サイトで確かめてください。",
    access: "最寄り駅は叡山電鉄の貴船口駅で、駅からバスに乗り換えて「貴船」で降り、徒歩約5分と案内されています。",
    official: "https://kifunejinja.jp/",
    officialLabel: "貴船神社 公式サイト",
  },
  {
    id: "koinoki",
    name: "恋木神社（福岡県筑後市）",
    area: "福岡・筑後",
    special:
      "水田天満宮の境内にある神社で、恋の神様「恋命」を祀るのは日本で一社のみと公式サイトで紹介されています。ハートの陶板が並ぶ「恋参道」が特徴です。",
    slip: "恋愛成就や良縁成就、結婚、夫婦円満の参拝を受け付けていると公式サイトに書かれています。おみくじの金額や授与時間は公式サイトで確認できなかったため、このページには書いていません。",
    access: "公式サイトでは、JR鹿児島本線・羽犬塚駅から車5分、徒歩20分と案内されています。",
    official: "https://www.mizuta-koinoki.jp/koinoki/",
    officialLabel: "恋木神社 公式サイト",
  },
  {
    id: "tsuyutenjin",
    name: "露天神社（大阪市北区）",
    area: "大阪・梅田",
    special:
      "「お初天神」の名前で知られる、梅田・曽根崎の総鎮守です。近松門左衛門の「曽根崎心中」ゆかりの地で、恋の成就を願う人々が訪れると公式サイトに書かれています。",
    slip: "水に浸すと文字が浮き出す恋みくじがあると紹介されています。金額や授与時間は公式サイトで確認できなかったため、このページには書いていません。出かける前に公式サイトを見てください。",
    access: "最寄り駅は大阪メトロ谷町線の東梅田駅で、梅田駅や大阪駅からも歩いて行ける場所です。",
    official: "http://www.tuyutenjin.com/",
    officialLabel: "露天神社 公式サイト",
  },
];

export default function JinjaContent() {
  const url = absoluteUrl("/jinja");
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
          { "@type": "ListItem", position: 2, name: "縁結び神社", item: url },
        ],
      },
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: JINJA_TITLE,
        description: JINJA_DESCRIPTION,
        inLanguage: "ja",
        url,
        image: absoluteUrl(OG_DEFAULT),
        dateModified: CONTENT_UPDATED.jinja,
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Section id="how-to-choose" title="縁結び神社の選びかた">
        <p>
          縁結び神社は、恋愛のおみくじの形や境内の雰囲気が神社ごとに違うので、行きたい場所の特徴で選ぶのがおすすめです。このページでは、公式サイトで確かめた情報だけを紹介します。
        </p>
        <Bullets
          items={[
            "恋愛の助言が多いおみくじを引きたい人は、種類の多い神社へ",
            "釣る・水に浮かべるなど、引く体験を楽しみたい人は名物のある神社へ",
            "まずは近くの神社で、静かにお参りするだけでも十分です",
            "金額と時間は、行く前に公式サイトで確かめる",
          ]}
        />
      </Section>

      <Section id="shrine-list" title="恋愛おみくじが引ける神社">
        <p>
          恋愛おみくじが引ける神社として、ここでは5社を紹介します。特徴と最寄り駅、公式サイトへのリンクをまとめました。
        </p>
        <div className="flex flex-col gap-6">
          {SHRINES.map((s) => (
            <article
              key={s.id}
              id={`shrine-${s.id}`}
              className="rounded-card border border-line bg-surface p-5 leading-8"
            >
              <h3 className="font-display text-lg font-extrabold text-primary-text">{s.name}</h3>
              <p className="text-sm text-muted">{s.area}</p>
              <p>{s.special}</p>
              <p>{s.slip}</p>
              <p>行き方：{s.access}</p>
              <p>
                <a href={s.official} target="_blank" rel="noopener noreferrer" className={extCls}>
                  {s.officialLabel}
                </a>
              </p>
            </article>
          ))}
        </div>
        <p>
          紹介した内容は2026年12月21日に各神社の公式サイトで確かめたものです。授与品は準備数に達すると一時的に受けられないこともあるため、行く前に公式サイトを見てください。
        </p>
      </Section>

      <Section id="by-area" title="地域で選ぶなら">
        <p>
          地域で選ぶなら、東京は東京大神宮、埼玉は川越氷川神社、京都は貴船神社、大阪は露天神社、福岡は恋木神社が候補になります。
        </p>
        <p>
          旅行やお出かけの予定に合わせて選ぶと、無理のない参拝になります。近くの神社に恋愛のおみくじがなくても、静かにお参りする時間そのものが気持ちを整えてくれます。
        </p>
      </Section>

      <Section id="reading-slip" title="引いたおみくじの読みかた">
        <p>
          引いたおみくじは、吉凶の文字だけでなく、恋愛や待ち人などの欄の言葉までゆっくり読むのがおすすめです。
        </p>
        <p>
          心に残った一文を手帳に書き写しておくと、あとで読み返したときに新しい気づきがあります。順番や欄の意味は
          <Link prefetch={false} href="/omikuji-junban" className={linkCls}>
            おみくじ順番
          </Link>
          のページで解説しています。
        </p>
      </Section>

      <Section id="real-vs-online" title="神社のおみくじとオンラインの恋みくじの違い">
        <p>
          神社のおみくじは、その神社の境内で参拝の流れの中で受けるもので、オンラインの恋みくじは家から無料で引ける楽しみのための言葉です。
        </p>
        <Bullets
          items={[
            "神社のおみくじ：境内で受け取り、紙の札を結ぶか持ち帰る",
            "オンラインの恋みくじ：スマホで一日ひとつ、言葉と解説が届く",
            "どちらも、恋の結果を決めるものではなく日々の目安",
            "遠い日はオンライン、行ける日は神社へ、と使い分けられます",
          ]}
        />
        <p>
          家から引く恋みくじは
          <Link prefetch={false} href="/" className={linkCls}>
            トップページ
          </Link>
          からどうぞ。おみくじの順番や意味を知りたい人は
          <Link prefetch={false} href="/omikuji-junban" className={linkCls}>
            おみくじ順番
          </Link>
          のページも読んでみてください。
        </p>
      </Section>

      <Section id="manners" title="参拝の基本の作法">
        <p>
          参拝の作法は、鳥居で一礼し、手水舎で手と口を清め、拝殿で二礼二拍手一礼が基本とされています。神社によって案内が違うこともあるので、境内の案内に従ってください。
        </p>
        <Bullets
          items={[
            "参道の真ん中は避けて、端を歩く",
            "手水舎では、柄杓の水で手と口を清める",
            "拝殿では二礼二拍手一礼で、感謝と願いを伝える",
            "おみくじは参拝のあとに受ける",
            "結ぶときは決められた結び所だけに結ぶ",
            "写真は境内の案内を守り、ほかの人の迷惑にならないように",
          ]}
        />
      </Section>

      <Section id="before-you-go" title="出かける前に確かめること">
        <p>
          出かける前には、授与所の時間とおみくじの有無を公式サイトで確かめるのが安心です。境内に入れる時間と、おみくじを受けられる時間は別のことがあります。
        </p>
        <Bullets
          items={[
            "授与所（おみくじを受けられる場所）の時間",
            "おみくじの種類と初穂料が公式サイトに書かれているか",
            "祭事の日は時間が変わることがある",
            "最寄り駅からの行き方と、帰りの電車やバスの時間",
          ]}
        />
      </Section>

      <Section id="enjoy-safely" title="安心して楽しむために">
        <p>
          おみくじは、楽しみながら読むやさしい目安です。良い結果でも悪い結果でも、恋の結果が決まるわけではありません。
        </p>
        <p>
          結果に気持ちが引っ張られて苦しくなるときは、札を結んで休んでください。毎日の言葉は
          <Link prefetch={false} href="/" className={linkCls}>
            恋みくじ
          </Link>
          でも受け取れます。
        </p>
      </Section>

      <Section id="faq" title="よくある質問">
        <p>縁結び神社と恋愛おみくじについて、よく聞かれる質問をまとめました。</p>
        <FaqList items={FAQ} />
      </Section>
      <UpdatedDate page="jinja" />
    </div>
  );
}
