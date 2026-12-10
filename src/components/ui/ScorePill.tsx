interface ScorePillProps {
  score: number;
  label?: string;
  size?: "sm" | "md";
}

export function ScorePill({ score, label, size = "md" }: ScorePillProps) {
  const tone =
    score >= 8
      ? "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800"
      : score >= 5
        ? "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-800"
        : "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-800";

  const sizing =
    size === "sm"
      ? "px-2 py-0.5 text-xs"
      : "px-3 py-1 text-sm font-semibold";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${tone} ${sizing}`}
    >
      {label ? <span>{label}:</span> : null}
      <span className="tabular-nums font-bold">{score}/10</span>
    </span>
  );
}
