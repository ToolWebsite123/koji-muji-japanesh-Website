import type { Option } from "@/lib/profile";

type Props = {
  name: string;
  legend: string;
  hint?: string;
  options: readonly Option[];
  value: string;
  onChange: (id: string) => void;
  columns?: 2 | 3;
};

// A group of radio buttons that look like chips.
// Uses real <fieldset>, <legend>, <input type="radio"> and <label> (accessibility).
export default function ChoiceGroup({ name, legend, hint, options, value, onChange, columns = 3 }: Props) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 font-bold">
        {legend}
        {hint && <span className="ml-2 text-xs font-normal text-muted">{hint}</span>}
      </legend>
      <div className={`grid gap-2 ${columns === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
        {options.map((o) => {
          const id = `${name}-${o.id}`;
          return (
            <div key={o.id}>
              <input
                type="radio"
                id={id}
                name={name}
                value={o.id}
                checked={value === o.id}
                onChange={() => onChange(o.id)}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className="tap flex h-full cursor-pointer items-center justify-center rounded-full border border-line bg-surface px-2 py-2 text-center text-sm leading-snug transition-colors hover:bg-soft peer-checked:border-primary peer-checked:bg-soft peer-checked:font-bold peer-checked:text-primary-text peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary"
              >
                {o.label}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
