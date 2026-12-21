"use client";

// はっきりモード (Phase 5): opt-in only, default off. When on, advice
// wording becomes clearer and more direct while staying kind — it never
// insults, scares, or guarantees an outcome. Browser only, not saved.
export default function StraightTalkToggle({
  id,
  checked,
  onChange,
}: {
  id: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start gap-3 rounded-card bg-soft p-4">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-5 w-5 shrink-0 accent-primary"
      />
      <label htmlFor={id} className="text-sm leading-relaxed">
        <span className="font-bold text-primary-text">はっきりモード</span>
        <span className="block text-muted">
          オンにすると、アドバイスの言葉が少しはっきりした言い方になります。きつい言葉や、結果を決めつける言葉は使いません。いつでもオフに戻せます。
        </span>
      </label>
    </div>
  );
}
