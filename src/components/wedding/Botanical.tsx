export function Botanical({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`botanical ${className}`}
      viewBox="0 0 240 390"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="1">
        <path d="M114 382C90 290 154 180 120 30M111 324C66 285 53 243 34 211M120 276C169 232 183 194 207 159M127 213C83 187 76 148 63 120M130 162C159 137 175 103 176 72M123 96C101 71 89 49 88 18" />
        {[
          [102, 298, -50],
          [91, 272, -60],
          [75, 246, -45],
          [56, 224, -40],
          [130, 255, 40],
          [155, 228, 45],
          [175, 199, 40],
          [193, 173, 35],
          [116, 197, -60],
          [94, 174, -50],
          [78, 145, -35],
          [133, 148, 40],
          [153, 120, 40],
          [167, 92, 20],
          [117, 81, -40],
          [99, 51, -35],
        ].map(([x, y, r], i) => (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx="9"
            ry="25"
            transform={`rotate(${r} ${x} ${y})`}
          />
        ))}
        <path d="M120 34C94 9 114-7 120 7C134-6 147 15 120 34Z" />
      </g>
    </svg>
  );
}
export function Ornament() {
  return (
    <div className="ornament" aria-hidden="true">
      <span />
      <svg viewBox="0 0 44 24" fill="none">
        <path
          d="M22 12C8-5 0 12 22 12C8 29 0 12 22 12ZM22 12C36-5 44 12 22 12C36 29 44 12 22 12Z"
          stroke="currentColor"
        />
        <path d="M22 3L26 12L22 21L18 12Z" stroke="currentColor" />
      </svg>
      <span />
    </div>
  );
}
