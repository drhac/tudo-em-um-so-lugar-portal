"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { renderRawLatexDisplay, renderRawLatexInline } from "@/lib/katex-formula";

function renderInlineSegment(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Matches: [internal link](/path/), **bold**, `code`, *italic*, or $inline-math$ (skipping R$)
  const tokenRx =
    /(\[([^\]\n]{1,90})\]\((\/[a-zA-Z0-9/_-]+\/?)\)|\*\*[^*]+\*\*|`[^`]+`|\*(?!\s)[^*]+(?<!\s)\*|(?<![\\R])\$(?!\$)([^$\n]{1,480}?)(?<!\\)\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRx.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (match[2] && match[3]) {
      const label = match[2];
      const href = match[3];
      nodes.push(
        <Link
          key={key}
          href={href}
          className="mx-0.5 inline-flex items-center gap-0.5 rounded-md border border-outros/45 bg-outros/12 px-1.5 py-0.5 text-[11.5px] font-semibold text-text transition-colors hover:border-outros hover:bg-outros/20"
        >
          <span>{label}</span>
          <ArrowUpRight size={11} aria-hidden="true" className="text-outros" />
        </Link>,
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key} className="font-semibold text-text">
          {renderInlineSegment(token.slice(2, -2), `${key}-b`)}
        </strong>,
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded border border-line bg-surface-2 px-1 py-0.5 font-mono text-[11px] text-text"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={key} className="italic text-text">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith("$") && token.endsWith("$")) {
      const html = renderRawLatexInline(token);
      if (html) {
        nodes.push(
          <span
            key={key}
            className="inline-block align-baseline"
            dangerouslySetInnerHTML={{ __html: html }}
          />,
        );
      } else {
        nodes.push(token);
      }
    } else {
      nodes.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

export function TutorRichText({ content }: { content: string }): ReactNode {
  const normalized = content.replace(/\r\n/g, "\n").trim();
  if (!normalized) return null;

  const blocks = normalized.split(/(\$\$[\s\S]*?\$\$)/g);
  const out: ReactNode[] = [];

  blocks.forEach((part, bIdx) => {
    const trimmed = part.trim();
    if (!trimmed) return;

    if (trimmed.startsWith("$$") && trimmed.endsWith("$$") && trimmed.length > 4) {
      const html = renderRawLatexDisplay(trimmed);
      if (html) {
        out.push(
          <div
            key={`math-${bIdx}`}
            className="my-2 overflow-x-auto rounded-xl border border-line bg-deep/75 px-3 py-2 text-center"
            dangerouslySetInnerHTML={{ __html: html }}
          />,
        );
        return;
      }
    }

    const lines = trimmed.split("\n");
    let listItems: Array<{ ordered: boolean; text: string }> = [];
    let listKey = 0;

    const flushList = (suffix: string) => {
      if (listItems.length === 0) return;
      const isOrdered = listItems[0].ordered;
      const Tag = isOrdered ? "ol" : "ul";
      out.push(
        <Tag
          key={`list-${bIdx}-${listKey++}-${suffix}`}
          className={`my-1.5 space-y-1 pl-4 text-[12.5px] leading-relaxed text-text-soft ${
            isOrdered ? "list-decimal" : "list-disc"
          }`}
        >
          {listItems.map((it, li) => (
            <li key={li}>{renderInlineSegment(it.text, `li-${bIdx}-${listKey}-${li}`)}</li>
          ))}
        </Tag>,
      );
      listItems = [];
    };

    lines.forEach((rawLine, lIdx) => {
      const line = rawLine.trim();
      if (!line) {
        flushList(`gap-${lIdx}`);
        return;
      }

      const ulMatch = line.match(/^[-•*]\s+(.+)$/);
      const olMatch = line.match(/^\d+[.)]\s+(.+)$/);
      if (ulMatch) {
        if (listItems.length > 0 && listItems[0].ordered) flushList(`sw-${lIdx}`);
        listItems.push({ ordered: false, text: ulMatch[1] });
        return;
      }
      if (olMatch) {
        if (listItems.length > 0 && !listItems[0].ordered) flushList(`sw-${lIdx}`);
        listItems.push({ ordered: true, text: olMatch[1] });
        return;
      }

      flushList(`txt-${lIdx}`);

      const hMatch = line.match(/^#{1,4}\s+(.+)$/);
      if (hMatch) {
        out.push(
          <h4
            key={`h-${bIdx}-${lIdx}`}
            className="mt-2.5 mb-1 font-display text-[13.5px] font-semibold text-text"
          >
            {renderInlineSegment(hMatch[1], `h-${bIdx}-${lIdx}`)}
          </h4>,
        );
        return;
      }

      if (line.startsWith(">")) {
        out.push(
          <blockquote
            key={`q-${bIdx}-${lIdx}`}
            className="my-1.5 border-l-2 border-outros/70 pl-2.5 text-[12.5px] italic text-text-soft"
          >
            {renderInlineSegment(line.replace(/^>\s*/, ""), `q-${bIdx}-${lIdx}`)}
          </blockquote>,
        );
        return;
      }

      out.push(
        <p key={`p-${bIdx}-${lIdx}`} className="my-1 text-[12.5px] leading-relaxed text-text-soft">
          {renderInlineSegment(line, `p-${bIdx}-${lIdx}`)}
        </p>,
      );
    });

    flushList("end");
  });

  return <div className="space-y-0.5">{out}</div>;
}
