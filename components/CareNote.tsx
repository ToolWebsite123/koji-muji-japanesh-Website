// Gentle support message with free Japanese help lines (PRD Section 4).
// Shown when a message talks about self-harm or deep distress.

const LINES = [
  { name: "よりそいホットライン", tel: "0120-279-338", note: "24時間・無料" },
  { name: "いのちの電話（フリーダイヤル）", tel: "0120-783-556", note: "毎日16時〜21時・無料" },
  { name: "24時間子供SOSダイヤル", tel: "0120-0-78310", note: "24時間・無料・子ども向け" },
  { name: "こころの健康相談統一ダイヤル", tel: "0570-064-556", note: "お住まいの地域の窓口につながります" },
];

export default function CareNote({ title = "ひとりで抱えこまないでね" }: { title?: string }) {
  return (
    <aside role="note" aria-label="相談できる窓口" className="rounded-card border border-primary/40 bg-surface p-5">
      <p className="font-bold">{title}</p>
      <p className="mt-2 text-sm">
        つらい気持ちを、だれかに話してみませんか。名前を言わなくても大丈夫な、無料の相談窓口があります。
      </p>
      <ul className="mt-3 flex flex-col gap-2 text-sm">
        {LINES.map((l) => (
          <li key={l.tel}>
            <span className="font-bold">{l.name}</span>
            <br />
            <a href={`tel:${l.tel.replace(/-/g, "")}`} className="text-base font-bold">
              {l.tel}
            </a>
            <span className="ml-2 text-xs text-muted">{l.note}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm">
        電話が苦手なら、SNSやチャットで相談できる窓口もあります：
        <a href="https://www.mhlw.go.jp/mamorouyokokoro/" target="_blank" rel="noopener noreferrer">
          厚生労働省「まもろうよ こころ」
        </a>
      </p>
    </aside>
  );
}
