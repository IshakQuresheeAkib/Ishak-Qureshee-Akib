"use client";

import { useEffect, useRef } from "react";

interface BlogProseProps {
  html: string;
  className?: string;
}

const ASCII_DIAGRAM_PATTERN = /[│┌┐└┘├┤┬┴┼▼▲►◄]|\+----|--+>/;

const CALLOUT_SECTIONS: Record<string, { variant: "trap" | "scene" | "exercise"; badge: string }> =
  {
    "production trap": { variant: "trap", badge: "Production Trap" },
    "the scene": { variant: "scene", badge: "Real-World Scene" },
    exercise: { variant: "exercise", badge: "Hands-On Exercise" },
  };

export default function BlogProse({ html, className = "" }: BlogProseProps): React.ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const cleanups: Array<() => void> = [];

    // 1. Group "### Production trap", "### The scene", and "### Exercise" sections into styled callout cards
    const headings = Array.from(root.querySelectorAll("h3"));
    for (const h3 of headings) {
      if (h3.parentElement?.classList.contains("blog-callout")) continue;
      const key = (h3.textContent ?? "").trim().toLowerCase();
      const match = CALLOUT_SECTIONS[key];
      if (!match) continue;

      const card = document.createElement("div");
      card.className = "blog-callout";
      card.dataset.variant = match.variant;

      const badge = document.createElement("span");
      badge.className = "blog-callout-badge";
      badge.textContent = match.badge;

      h3.parentNode?.insertBefore(card, h3);
      card.appendChild(badge);

      // Move siblings until the next H2/H3/HR
      let node: ChildNode | null = h3;
      while (node) {
        const next: ChildNode | null = node.nextSibling;
        if (
          node !== h3 &&
          node instanceof HTMLElement &&
          (node.tagName === "H2" || node.tagName === "H3" || node.tagName === "HR")
        ) {
          break;
        }
        card.appendChild(node);
        node = next;
      }
    }

    // 2. Elevate warning blockquotes into Warning Callouts; keep standard blockquotes as editorial pull-quotes
    root.querySelectorAll("blockquote").forEach((bq) => {
      if (bq.parentElement?.classList.contains("blog-callout")) return;
      const text = (bq.textContent ?? "").trim();
      if (/^(warning|security rule|caution):/i.test(text)) {
        const card = document.createElement("div");
        card.className = "blog-callout";
        card.dataset.variant = "warning";

        const badge = document.createElement("span");
        badge.className = "blog-callout-badge";
        badge.textContent = "Security Warning";

        bq.parentNode?.insertBefore(card, bq);
        card.appendChild(badge);
        while (bq.firstChild) {
          card.appendChild(bq.firstChild);
        }
        bq.remove();
      }
    });

    // 3. Highlight "Law 1. ..." bold lead paragraphs
    root.querySelectorAll("p").forEach((p) => {
      const strong = p.firstElementChild;
      if (
        strong &&
        strong.tagName === "STRONG" &&
        p.childNodes.length === 1 &&
        /^Law\s+\d+\./i.test((strong.textContent ?? "").trim())
      ) {
        p.classList.add("blog-law-lead");
      }
    });

    // 4. Elevate term/definition unordered lists (where most items start with **Term:**)
    root.querySelectorAll("ul").forEach((ul) => {
      if (ul.classList.contains("contains-task-list")) return;
      const items = Array.from(ul.children).filter((el) => el.tagName === "LI");
      if (items.length < 3) return;
      const termItems = items.filter((li) => {
        const firstEl = li.firstElementChild;
        return (
          firstEl &&
          firstEl.tagName === "STRONG" &&
          /:$/.test((firstEl.textContent ?? "").trim())
        );
      });
      if (termItems.length >= Math.ceil(items.length * 0.7)) {
        ul.classList.add("blog-term-list");
      }
    });

    // 5. Make GFM task checklists interactive
    root.querySelectorAll<HTMLLIElement>("li.task-list-item").forEach((li) => {
      const checkbox = li.querySelector<HTMLInputElement>('input[type="checkbox"]');
      if (!checkbox) return;
      checkbox.disabled = false;
      li.dataset.checked = checkbox.checked ? "true" : "false";

      const toggle = (event: MouseEvent): void => {
        if (event.target !== checkbox) {
          checkbox.checked = !checkbox.checked;
        }
        li.dataset.checked = checkbox.checked ? "true" : "false";
      };

      li.addEventListener("click", toggle);
      cleanups.push(() => li.removeEventListener("click", toggle));
    });

    // 6. Wrap tables for safe horizontal scrolling & style Yes/No boolean cells
    root.querySelectorAll("table").forEach((table) => {
      if (!table.parentElement?.classList.contains("blog-table-wrap")) {
        const wrap = document.createElement("div");
        wrap.className = "blog-table-wrap";
        table.parentNode?.insertBefore(wrap, table);
        wrap.appendChild(table);
      }

      table.querySelectorAll("td").forEach((td) => {
        const val = (td.textContent ?? "").trim();
        if (td.children.length === 0 && (val === "Yes" || val === "No")) {
          const pill = document.createElement("span");
          pill.className = val === "Yes" ? "blog-pill-yes" : "blog-pill-no";
          pill.textContent = val;
          td.textContent = "";
          td.appendChild(pill);
        }
      });
    });

    // 7. Enhance code blocks & ASCII architecture diagrams
    root.querySelectorAll("pre").forEach((pre) => {
      if (
        pre.parentElement?.classList.contains("blog-code-shell") ||
        pre.parentElement?.classList.contains("blog-diagram-shell")
      ) {
        return;
      }

      const codeEl = pre.querySelector("code");
      const rawText = codeEl?.textContent ?? pre.textContent ?? "";
      const dataLang = pre.dataset.language || codeEl?.className.match(/language-([a-zA-Z0-9_-]+)/)?.[1];
      const isPlainOrText = !dataLang || dataLang === "text" || dataLang === "plaintext";
      const isDiagram = isPlainOrText && ASCII_DIAGRAM_PATTERN.test(rawText);

      const langLabel = isDiagram
        ? "Architecture Flow"
        : dataLang
          ? dataLang.toUpperCase()
          : "Snippet";

      const shell = document.createElement("div");
      shell.className = isDiagram ? "blog-diagram-shell" : "blog-code-shell";

      const bar = document.createElement("div");
      bar.className = "blog-code-bar";

      const label = document.createElement("span");
      label.textContent = langLabel;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "blog-copy-btn";
      btn.textContent = "Copy";
      btn.setAttribute("aria-label", `Copy ${langLabel} snippet`);

      let resetTimer: number | undefined;
      const handleCopy = (): void => {
        if (!navigator.clipboard) return;
        void navigator.clipboard.writeText(rawText).then(() => {
          btn.textContent = "Copied";
          btn.dataset.copied = "true";
          window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => {
            btn.textContent = "Copy";
            btn.dataset.copied = "false";
          }, 1800);
        });
      };

      btn.addEventListener("click", handleCopy);
      cleanups.push(() => {
        btn.removeEventListener("click", handleCopy);
        window.clearTimeout(resetTimer);
      });

      bar.appendChild(label);
      bar.appendChild(btn);

      pre.parentNode?.insertBefore(shell, pre);
      shell.appendChild(bar);
      shell.appendChild(pre);
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [html]);

  return (
    <div
      ref={containerRef}
      className={`blog-prose ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
