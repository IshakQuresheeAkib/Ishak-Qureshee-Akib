"use client";

import { useEffect, useRef } from "react";

interface BlogProseProps {
  html: string;
  className?: string;
}

export default function BlogProse({ html, className = "" }: BlogProseProps): React.ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    // Wrap tables for safe horizontal scrolling on mobile
    root.querySelectorAll("table").forEach((table) => {
      if (table.parentElement?.classList.contains("blog-table-wrap")) return;
      const wrap = document.createElement("div");
      wrap.className = "blog-table-wrap";
      table.parentNode?.insertBefore(wrap, table);
      wrap.appendChild(table);
    });

    // Enhance code blocks with language label + one-click Copy button
    const cleanups: Array<() => void> = [];

    root.querySelectorAll("pre").forEach((pre) => {
      if (pre.parentElement?.classList.contains("blog-code-shell")) return;

      const codeEl = pre.querySelector("code");
      const langClass = codeEl?.className.match(/language-([a-zA-Z0-9_-]+)/);
      const langLabel = langClass ? langClass[1] : "text";

      const shell = document.createElement("div");
      shell.className = "blog-code-shell";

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
        const text = codeEl?.textContent ?? pre.textContent ?? "";
        if (!navigator.clipboard) return;
        void navigator.clipboard.writeText(text).then(() => {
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
