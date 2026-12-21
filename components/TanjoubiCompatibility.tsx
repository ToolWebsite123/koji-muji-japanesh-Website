"use client";

import { useState } from "react";
import { STAR_SIGNS, compatibilityMark } from "@/lib/tanjoubi";

// Mobile (below md) replacement for the 12x12 compatibility table on
// /tanjoubi: a 13-column table can only scroll sideways on a phone, so
// instead the reader picks one sign and sees that row as three stacked
// cards grouped by mark. The desktop table stays in TanjoubiContent
// (hidden below md); this block is hidden from md up. All 12 rows are
// rendered (non-selected ones hidden) so the full data is in the HTML
// even before/without JS interaction beyond the first sign.

const GROUPS = [
  { mark: "◎", label: "空気が合いやすい組み合わせ", note: "同じ元素同士" },
  { mark: "○", label: "相性の良い組み合わせ", note: "相性の良い元素同士" },
  { mark: "△", label: "違いから学び合える組み合わせ", note: "違う元素同士" },
] as const;

export default function TanjoubiCompatibility() {
  const [selectedId, setSelectedId] = useState(STAR_SIGNS[0].id);

  return (
    <div className="flex flex-col gap-4 md:hidden">
      <p id="compatibility-sign-label" className="font-bold">
        あなたの星座を選ぶ
      </p>
      <div
        role="group"
        aria-labelledby="compatibility-sign-label"
        className="grid grid-cols-3 gap-2"
      >
        {STAR_SIGNS.map((sign) => {
          const selected = sign.id === selectedId;
          return (
            <button
              key={sign.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setSelectedId(sign.id)}
              className={`min-h-11 rounded-full border px-2 text-sm font-bold ${
                selected
                  ? "border-primary bg-primary text-white"
                  : "border-line bg-surface text-ink"
              }`}
            >
              <span aria-hidden="true" className="mr-1">
                {sign.symbol}
              </span>
              {sign.name}
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="flex flex-col gap-4">
        {STAR_SIGNS.map((row) => (
          <section
            key={row.id}
            hidden={row.id !== selectedId}
            aria-label={`${row.name}との相性`}
            className={
              row.id === selectedId ? "flex flex-col gap-3" : "hidden"
            }
          >
            <h3 className="text-lg font-extrabold">
              <span aria-hidden="true" className="mr-2">
                {row.symbol}
              </span>
              {row.name}との相性
            </h3>
            {GROUPS.map((group) => {
              const signs = STAR_SIGNS.filter(
                (col) => compatibilityMark(row, col) === group.mark,
              );
              return (
                <div
                  key={group.mark}
                  className="rounded-card border border-line bg-surface p-4"
                >
                  <p className="font-bold text-primary-text">
                    <span aria-hidden="true" className="mr-2 text-lg">
                      {group.mark}
                    </span>
                    {group.label}
                    <span className="mt-0.5 block text-sm font-bold text-muted">
                      {group.note}
                    </span>
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {signs.map((col) => (
                      <li
                        key={col.id}
                        className="rounded-full bg-soft px-3 py-1.5 text-sm font-bold"
                      >
                        <span aria-hidden="true" className="mr-1">
                          {col.symbol}
                        </span>
                        {col.name}
                        {col.id === row.id ? (
                          <span className="ml-1 text-xs font-bold text-muted">
                            （同じ星座）
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}
