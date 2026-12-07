"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ArticleSearchHit } from "@/lib/topics/article-search-index";

type SearchTopic = { name: string; slug: string; description: string };
const normalize = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");

function excerpt(text: string, query: string) {
  const normText = normalize(text);
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  let index = normText.indexOf(normalize(query));
  if (index < 0 && terms.length > 0) {
    index = normText.indexOf(terms[0]);
  }
  if (index < 0) return text.slice(0, 150) + (text.length > 150 ? "…" : "");
  const start = Math.max(0, index - 60);
  const end = Math.min(text.length, index + query.length + 105);
  return `${start ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

function appendHighlightQuery(href: string, rawQuery: string): string {
  const q = rawQuery.trim();
  if (!q) return href;
  const [pathAndQuery, hash] = href.split("#");
  const sep = pathAndQuery.includes("?") ? "&" : "?";
  return `${pathAndQuery}${sep}q=${encodeURIComponent(q)}${hash ? `#${hash}` : ""}`;
}

export function SubjectSearch({
  topics,
  basePath,
  subject,
  hits,
}: {
  topics: SearchTopic[];
  basePath: string;
  subject: string;
  hits: ArticleSearchHit[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const term = normalize(query.trim());

  const results = useMemo(() => {
    const terms = term.split(/\s+/).filter(Boolean);
    if (term.length < 2 || terms.length === 0) return [];
    const headings = topics
      .filter((item) => {
        const hay = normalize(`${item.name} ${item.description}`);
        return terms.every((t) => hay.includes(t));
      })
      .map((item) => ({
        topicName: item.name,
        section: "Tópico",
        text: item.description,
        href: `${basePath}/${item.slug}/`,
      }));
    const body = hits.filter((hit) => {
      const hay = normalize(`${hit.topicName} ${hit.section} ${hit.text}`);
      return terms.every((t) => hay.includes(t));
    });
    return [...headings, ...body].slice(0, 30);
  }, [term, topics, hits, basePath]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && results.length > 0) {
      event.preventDefault();
      router.push(appendHighlightQuery(results[0].href, query));
    }
  };

  return (
    <section className="relative mt-6 w-full" aria-label={`Pesquisa em ${subject}`}>
      <label htmlFor="subject-topic-search" className="mb-2 block text-sm font-semibold text-text">
        Pesquisar em {subject}
      </label>
      <input
        id="subject-topic-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Tópico, conceito, estrutura ou trecho (Enter abre e destaca por 5s)"
        autoComplete="off"
        aria-controls="subject-search-results"
        className="min-h-11 w-full rounded-md border border-line-ui bg-surface px-4 text-text placeholder:text-text-muted focus-visible:outline-none focus-visible:shadow-focus"
      />
      {term.length >= 2 && (
        <div
          id="subject-search-results"
          className="relative z-30 mt-2 rounded-lg border border-line bg-surface p-2 shadow-card"
          aria-live="polite"
        >
          <p className="px-3 py-2 text-sm text-text-muted" role="status">
            {results.length
              ? `${results.length} resultado${results.length === 1 ? "" : "s"}${results.length === 30 ? " (primeiros 30)" : ""} · pressione Enter para ir direto ao trecho`
              : "Nenhum resultado encontrado nesta matéria."}
          </p>
          {results.length > 0 && (
            <ul className="max-h-96 overflow-y-auto">
              {results.map((hit, index) => (
                <li key={`${hit.href}-${index}`}>
                  <a
                    href={appendHighlightQuery(hit.href, query)}
                    className="block rounded-md px-3 py-3 text-text hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus"
                  >
                    <span className="block text-sm font-semibold">
                      {hit.topicName} <span aria-hidden="true">·</span> {hit.section}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-text-soft">
                      {excerpt(hit.text, query.trim())}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
