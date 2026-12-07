import type { ReactNode } from "react";

type ResultPanelProps = {
  label: string;
  value: string;
  caption?: string;
  children?: ReactNode;
};

/** Bloco de destaque. O `aria-live` anuncia apenas o valor principal, não cada linha. */
export function ResultPanel({ label, value, caption, children }: ResultPanelProps) {
  return (
    <div className="rounded-lg border border-line bg-surface-2/60 p-4">
      <p className="text-label uppercase text-text-muted">{label}</p>
      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="mt-1.5 font-display text-h2 tabular-nums text-text"
      >
        {value}
      </p>
      {caption ? <p className="mt-1 text-sm text-text-soft">{caption}</p> : null}
      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}

type ResultRow = {
  label: string;
  value: string;
  strong?: boolean;
};

export function ResultRows({ rows }: { rows: ResultRow[] }) {
  return (
    <dl className="divide-y divide-line/70 border-y border-line/70">
      {rows.map((row) => (
        <div key={row.label} className="flex items-baseline justify-between gap-4 py-2">
          <dt className={`text-sm ${row.strong ? "font-medium text-text" : "text-text-muted"}`}>
            {row.label}
          </dt>
          <dd
            className={`text-right text-sm tabular-nums ${
              row.strong ? "font-semibold text-text" : "text-text-soft"
            }`}
          >
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Memória de cálculo: fórmulas e substitutions, sem poluir o resultado principal. */
export function MathDetails({ children, title = "Memória de cálculo" }: { children: ReactNode; title?: string }) {
  return (
    <details className="group mt-4 rounded-md border border-line bg-surface-2/40 px-3 py-2">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold text-text-muted transition-colors duration-base hover:text-text">
        {title}
        <svg
          aria-hidden="true"
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          className="transition-transform duration-base ease-standard group-open:rotate-180"
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-text-soft">{children}</div>
    </details>
  );
}

export function Formula({ children }: { children: ReactNode }) {
  return (
    <code className="block rounded-sm bg-bg-deep px-2 py-1.5 font-mono text-[0.72rem] text-text-soft">
      {children}
    </code>
  );
}
