"use client";

import Link from "next/link";
import type { ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong
          key={`b-${key++}`}
          className="font-semibold text-[var(--text-primary)]"
        >
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const cleanHref = href.trim();
        const isInternal = cleanHref.startsWith("/");
        const isExternal = /^https?:\/\//i.test(cleanHref);

        if (isInternal) {
          parts.push(
            <Link
              key={`l-${key++}`}
              href={cleanHref}
              className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2 hover:opacity-80"
            >
              {label}
            </Link>,
          );
        } else if (isExternal) {
          parts.push(
            <a
              key={`a-${key++}`}
              href={cleanHref}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2 hover:opacity-80"
            >
              {label}
            </a>,
          );
        } else {
          parts.push(label);
        }
      } else {
        parts.push(token);
      }
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export default function MarkdownContent({
  content,
  className = "",
}: {
  content: string;
  className?: string;
}) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let listItems: string[] = [];
  let key = 0;

  const flushList = () => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul
        key={`ul-${key++}`}
        className="list-disc pl-5 space-y-1.5 text-sm text-[var(--text-muted)]"
      >
        {listItems.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {renderInline(item)}
          </li>
        ))}
      </ul>,
    );
    listItems = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith("### ")) {
      flushList();
      blocks.push(
        <h3
          key={`h3-${key++}`}
          className="text-base font-semibold text-[var(--text-primary)] pt-2"
        >
          {renderInline(line.slice(4))}
        </h3>,
      );
    } else if (line.startsWith("## ")) {
      flushList();
      blocks.push(
        <h2
          key={`h2-${key++}`}
          className="text-lg font-bold text-[var(--text-primary)] pt-3"
        >
          {renderInline(line.slice(3))}
        </h2>,
      );
    } else if (line.startsWith("# ")) {
      flushList();
      blocks.push(
        <h2
          key={`h1-${key++}`}
          className="text-xl font-bold text-[var(--text-primary)] pt-3"
        >
          {renderInline(line.slice(2))}
        </h2>,
      );
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      listItems.push(line.slice(2));
    } else {
      flushList();
      blocks.push(
        <p
          key={`p-${key++}`}
          className="text-sm text-[var(--text-muted)] leading-relaxed"
        >
          {renderInline(line)}
        </p>,
      );
    }
  }

  flushList();

  return <div className={`space-y-3 ${className}`}>{blocks}</div>;
}
