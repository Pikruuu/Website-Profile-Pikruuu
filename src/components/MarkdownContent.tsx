import type { ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\))/g);

  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>
      );
    }

    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }

    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-[5px] border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[0.9em] text-ink"
        >
          {token.slice(1, -1)}
        </code>
      );
    }

    const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-accent"
        >
          {linkMatch[1]}
        </a>
      );
    }

    return token;
  });
}

/**
 * Lightweight, XSS-safe Markdown renderer (JSX nodes only, no raw HTML).
 */
export default function MarkdownContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith("```")) {
        codeLines.push(lines[i] ?? "");
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre
          key={`code-${blocks.length}`}
          className="overflow-x-auto rounded-[12px] border border-line bg-surface-2 p-4 font-mono text-[13px] leading-relaxed text-ink"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      if (level === 1) {
        blocks.push(
          <h3
            key={`h-${blocks.length}`}
            className="pt-2 font-display text-[26px] font-normal leading-tight text-ink"
          >
            {renderInline(headingText)}
          </h3>
        );
      } else if (level === 2) {
        blocks.push(
          <h4
            key={`h-${blocks.length}`}
            className="pt-2 font-display text-[22px] font-normal leading-tight text-ink"
          >
            {renderInline(headingText)}
          </h4>
        );
      } else {
        blocks.push(
          <h5
            key={`h-${blocks.length}`}
            className="pt-1 text-[16px] font-semibold text-ink"
          >
            {renderInline(headingText)}
          </h5>
        );
      }
      i += 1;
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul
          key={`ul-${blocks.length}`}
          className="list-disc space-y-1.5 pl-5 text-[15px] leading-[1.65] text-ink-soft sm:text-[16px]"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol
          key={`ol-${blocks.length}`}
          className="list-decimal space-y-1.5 pl-5 text-[15px] leading-[1.65] text-ink-soft sm:text-[16px]"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      (lines[i] ?? "").trim() !== "" &&
      !(lines[i] ?? "").trim().startsWith("```") &&
      !/^(#{1,3})\s+/.test((lines[i] ?? "").trim()) &&
      !/^[-*]\s+/.test((lines[i] ?? "").trim()) &&
      !/^\d+\.\s+/.test((lines[i] ?? "").trim())
    ) {
      paragraphLines.push((lines[i] ?? "").trim());
      i += 1;
    }
    blocks.push(
      <p
        key={`p-${blocks.length}`}
        className="text-[15px] leading-[1.7] text-ink-soft sm:text-[16px]"
      >
        {renderInline(paragraphLines.join(" "))}
      </p>
    );
  }

  return <div className="flex flex-col gap-4">{blocks}</div>;
}
