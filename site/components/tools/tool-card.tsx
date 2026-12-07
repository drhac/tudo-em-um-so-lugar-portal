import type { LucideIcon } from "lucide-react";

import type { ReactNode } from "react";

type ToolCardProps = {
  id: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  children: ReactNode;
  className?: string;
};

export function ToolCard({ id, title, subtitle, icon: Icon, children, className = "" }: ToolCardProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titulo`}
      className={`scroll-mt-32 rounded-xl border border-line bg-surface p-5 shadow-card transition-colors duration-base ease-standard hover:border-line-strong sm:p-6 ${className}`}
    >
      <header className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-sm text-[var(--accent-text)]"
          style={{
            backgroundColor: "color-mix(in srgb, var(--accent) 12%, transparent)",
            boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--accent) 22%, transparent)",
          }}
        >
          <Icon size={20} strokeWidth={1.75} focusable="false" />
        </span>
        <div className="min-w-0">
          <h2 id={`${id}-titulo`} className="text-h3 text-text">
            {title}
          </h2>
          <p className="mt-1 text-sm text-text-soft">{subtitle}</p>
        </div>
      </header>
      <div className="mt-5">{children}</div>
    </section>
  );
}
