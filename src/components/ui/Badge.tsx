import type { ReactNode } from "react";

export type BadgeVariant =
  | "default"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "outline";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default:
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  primary:
    "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200",
  success:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200",
  warning:
    "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-200",
  danger:
    "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-200",
  outline:
    "border border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300",
};

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({
  children,
  variant = "default",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium tracking-tight ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
