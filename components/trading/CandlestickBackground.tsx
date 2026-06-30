export function CandlestickBackground() {
  const candles = [
    { x: 8, h: 42, bullish: true, delay: 0 },
    { x: 14, h: 28, bullish: false, delay: 0.2 },
    { x: 20, h: 55, bullish: true, delay: 0.4 },
    { x: 26, h: 35, bullish: true, delay: 0.1 },
    { x: 32, h: 48, bullish: false, delay: 0.3 },
    { x: 38, h: 62, bullish: true, delay: 0.5 },
    { x: 44, h: 30, bullish: false, delay: 0.15 },
    { x: 50, h: 50, bullish: true, delay: 0.25 },
    { x: 56, h: 38, bullish: true, delay: 0.35 },
    { x: 62, h: 45, bullish: false, delay: 0.45 },
    { x: 68, h: 58, bullish: true, delay: 0.55 },
    { x: 74, h: 32, bullish: false, delay: 0.2 },
    { x: 80, h: 52, bullish: true, delay: 0.4 },
    { x: 86, h: 40, bullish: true, delay: 0.3 },
    { x: 92, h: 46, bullish: false, delay: 0.5 },
  ];

  return (
    <div
      className="ep-decor pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="trend" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--color-ep-green)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--color-ep-green)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--color-ep-green)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,75 Q25,60 50,45 T100,25"
          fill="none"
          stroke="url(#trend)"
          strokeWidth="0.3"
        />
        {candles.map((c, i) => (
          <g
            key={i}
            className="animate-candle-float"
            style={{ animationDelay: `${c.delay}s` }}
          >
            <line
              x1={c.x}
              y1={100 - c.h - 15}
              x2={c.x}
              y2={100 - 10}
              stroke={c.bullish ? "var(--color-ep-green)" : "var(--color-ep-red)"}
              strokeWidth="0.15"
            />
            <rect
              x={c.x - 0.8}
              y={100 - c.h - 5}
              width="1.6"
              height={c.h * 0.6}
              fill={c.bullish ? "var(--color-ep-green)" : "var(--color-ep-red)"}
              rx="0.2"
            />
          </g>
        ))}
      </svg>
      <div className="absolute inset-0 bg-gradient-to-b from-ep-bg via-transparent to-ep-bg" />
    </div>
  );
}
