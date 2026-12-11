// Our wax seal: deep rose wax, gold ring, a heart with a tiny wing
export default function WaxSeal({ className = "h-16 w-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <path
        d="M32 3 C38 4 41 2 46 6 C51 9 55 9 58 15 C61 20 60 25 62 31 C63 37 60 41 58 46 C55 52 51 54 46 58 C41 61 37 60 32 62 C26 62 22 61 17 58 C12 55 9 52 6 46 C3 40 3 36 2 31 C2 25 4 21 7 16 C10 10 13 8 18 5 C23 2 27 3 32 3 Z"
        fill="#B8234A"
      />
      <circle cx="32" cy="32" r="21" fill="none" stroke="#E2B86B" strokeWidth="1.6" opacity="0.9" />
      <circle cx="32" cy="32" r="18" fill="#C92D55" />
      <path
        d="M32 44 C24 38 21 34 21 30 C21 26.5 23.7 24 27 24 C29.3 24 31 25.3 32 27 C33 25.3 34.7 24 37 24 C40.3 24 43 26.5 43 30 C43 34 40 38 32 44 Z"
        fill="#E2B86B"
      />
      <path d="M43 27 C47 24 50 24 52 25 C50 27 47 29 43 30 Z" fill="#E2B86B" opacity="0.85" />
    </svg>
  );
}
