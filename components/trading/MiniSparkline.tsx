export function MiniSparkline({ positive = true }: { positive?: boolean }) {
  return (
    <svg
      width="64"
      height="20"
      viewBox="0 0 64 20"
      className={`opacity-70 ${positive ? "text-ep-green" : "text-ep-red"}`}
      aria-hidden
    >
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        points={
          positive
            ? "0,16 8,14 16,12 24,10 32,8 40,9 48,6 56,4 64,2"
            : "0,4 8,6 16,8 24,10 32,12 40,11 48,14 56,16 64,18"
        }
      />
    </svg>
  );
}
