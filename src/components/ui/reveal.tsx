import { useEffect, useRef, type ElementType, type ReactNode } from "react";

type RevealTag = "div" | "section" | "article" | "li" | "aside" | "header";

/** One IntersectionObserver shared by every reveal on the page. */
let observer: IntersectionObserver | null = null;
const pending = new WeakMap<Element, () => void>();

function getObserver() {
  if (typeof window === "undefined") return null;
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const run = pending.get(entry.target);
          pending.delete(entry.target);
          observer?.unobserve(entry.target);
          run?.();
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
    );
  }
  return observer;
}

/**
 * Fades a block in once as it scrolls into view. Only opacity and transform change, so the
 * browser can composite it without repainting the page.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  scale = false,
  as = "div",
  id,
}: {
  children: ReactNode;
  className?: string;
  /** Stagger in milliseconds. */
  delay?: number;
  scale?: boolean;
  as?: RevealTag;
  id?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.classList.add("in");
      return;
    }
    const io = getObserver();
    if (!io) {
      node.classList.add("in");
      return;
    }
    pending.set(node, () => node.classList.add("in"));
    io.observe(node);
    return () => {
      pending.delete(node);
      io.unobserve(node);
    };
  }, []);

  const Tag = as as ElementType;
  return (
    <Tag
      ref={ref}
      id={id}
      className={`rv ${scale ? "rv-scale" : ""} ${className}`.trim()}
      style={delay ? ({ "--rv-delay": `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
