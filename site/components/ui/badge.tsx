type BadgeProps = {
  children: React.ReactNode;
  className?: string;
};

/** Contagem decorativa; o acento vem do contexto `data-area`. Nunca é alvo de toque isolado. */
export function Badge({ children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex h-6 min-w-6 items-center justify-center gap-1 rounded-full px-2 text-xs font-semibold tabular-nums ${className}`}
      style={{
        backgroundColor: "color-mix(in srgb, var(--accent) 12%, transparent)",
        color: "var(--accent-text)",
        boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--accent) 22%, transparent)",
      }}
    >
      {children}
    </span>
  );
}
