// Soft sky behind every page: time-of-day colors (data-sky on <html>), tiny stars
// and a few floating paper hearts. Pure CSS/SVG, decoration only.

// [left %, top %, delay s, size px]
const HEARTS: [number, number, number, number][] = [
  [8, 14, 0, 16],
  [86, 9, -3, 20],
  [70, 32, -7, 14],
  [18, 46, -5, 18],
  [92, 62, -10, 15],
  [5, 78, -2, 14],
];

export default function NightSky() {
  return (
    <div className="sky" aria-hidden="true">
      {HEARTS.map(([left, top, delay, size]) => (
        <svg
          key={`${left}-${top}`}
          viewBox="0 0 24 24"
          className="sky-heart"
          style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${delay}s` }}
        >
          {/* Paper heart: two halves with a soft fold line */}
          <path d="M12 21 C5 15.5 2 12 2 8.2 C2 5.3 4.3 3 7.1 3 C9.2 3 11 4.3 12 6 C13 4.3 14.8 3 16.9 3 C19.7 3 22 5.3 22 8.2 C22 12 19 15.5 12 21 Z" fill="currentColor" />
          <path d="M12 6 L12 21" stroke="#fff" strokeOpacity="0.45" strokeWidth="1" />
        </svg>
      ))}
    </div>
  );
}
