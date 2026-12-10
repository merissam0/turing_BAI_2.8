import type { ReactNode } from "react";

export const inputClass =
  "min-h-11 w-full rounded-sm border border-rule bg-surface px-3 py-2 text-base focus:border-accent";

export default function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="label-caps mb-1.5 block">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}
