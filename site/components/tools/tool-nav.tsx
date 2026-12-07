import { financialTools } from "./catalog";

export function ToolNav() {
  return (
    <nav
      aria-label="Ferramentas de matemática financeira"
      className="sticky top-16 z-20 border-y border-line/60 bg-bg/90 backdrop-blur-xl"
    >
      <div className="relative">
        <div className="container-page no-scrollbar flex gap-1.5 overflow-x-auto py-2.5">
          <span className="sr-only">Ir para a ferramenta:</span>
          {financialTools.map((tool) => (
            <a
              key={tool.id}
              href={`#${tool.id}`}
              className="tool-chip inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface/70 px-3 text-xs font-medium text-text-soft focus-visible:outline-none focus-visible:shadow-focus"
            >
              <tool.icon aria-hidden="true" focusable="false" size={14} strokeWidth={1.75} />
              {tool.navLabel}
            </a>
          ))}
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-bg to-transparent lg:hidden"
        />
      </div>
    </nav>
  );
}
