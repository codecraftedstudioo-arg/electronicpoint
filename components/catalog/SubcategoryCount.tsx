export function SubcategoryCount({ count }: { count: number }) {
  return (
    <span
      className={`shrink-0 font-mono text-xs font-semibold tabular-nums ${
        count > 0 ? "text-ep-green" : "text-ep-red"
      }`}
    >
      ({count})
    </span>
  );
}
