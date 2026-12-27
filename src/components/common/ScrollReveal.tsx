"use client";

import React, { useEffect, useRef, useState } from "react";
import { SectionAnimationConfig, SectionAnimationType } from "@/types";

interface ScrollRevealProps {
  children: React.ReactNode;
  animation?: SectionAnimationConfig;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
}

export default function ScrollReveal({
  children,
  animation,
  className = "",
  style,
  id,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  const animType: SectionAnimationType = animation?.type || "fade_up";
  const isNone = animType === "none";
  const durationMs = animation?.duration ?? 650;
  const delayMs = animation?.delay ?? 0;

  useEffect(() => {
    if (isNone) {
      setIsRevealed(true);
      return;
    }

    if (typeof window !== "undefined") {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        setIsRevealed(true);
        return;
      }
    }

    const node = containerRef.current;
    if (!node) return;

    // Auto-detect multi-item grid/list children and apply sequential stagger animation
    const findStaggerItems = (root: HTMLElement): HTMLElement[] => {
      const excludedPattern = /header|actions|buttons|dots|tabs|tags|badges|meta|price|stars|nav|indicator/i;
      const queue: { el: HTMLElement; depth: number }[] = [{ el: root, depth: 0 }];

      while (queue.length > 0) {
        const current = queue.shift()!;
        const { el, depth } = current;
        if (depth > 0 && el.children.length >= 2) {
          const cls = typeof el.className === "string" ? el.className : "";
          if (!excludedPattern.test(cls)) {
            const display = window.getComputedStyle(el).display;
            const isGridOrList =
              display === "grid" ||
              display === "inline-grid" ||
              /grid|cards|list|steps|plans|items|strip|row/i.test(cls);
            if (isGridOrList) {
              return Array.from(el.children).filter(
                (child): child is HTMLElement => child instanceof HTMLElement
              );
            }
          }
        }
        if (depth < 4) {
          for (const child of Array.from(el.children)) {
            if (child instanceof HTMLElement) {
              queue.push({ el: child, depth: depth + 1 });
            }
          }
        }
      }
      return [];
    };

    const items = findStaggerItems(node);
    const animCls = `scrollAnim_${animType}`;
    if (items.length >= 2) {
      node.setAttribute("data-stagger", "true");
      items.forEach((item, idx) => {
        item.classList.add("scrollStaggerItem", animCls);
        item.style.setProperty("--reveal-duration", `${durationMs}ms`);
        item.style.setProperty("--reveal-delay", `${delayMs + idx * 95}ms`);
      });
    } else {
      node.removeAttribute("data-stagger");
    }

    // Use IntersectionObserver to trigger animation when section scrolls into view
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsRevealed(true);
            if (animation?.once !== false) {
              observer.unobserve(entry.target);
            }
          } else if (animation?.once === false) {
            setIsRevealed(false);
          }
        });
      },
      {
        threshold: animation?.threshold ?? 0.08,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (items.length >= 2) {
        node.removeAttribute("data-stagger");
        items.forEach((item) => {
          item.classList.remove("scrollStaggerItem", animCls);
          item.style.removeProperty("--reveal-duration");
          item.style.removeProperty("--reveal-delay");
        });
      }
    };
  }, [isNone, animType, durationMs, delayMs, animation?.once, animation?.threshold]);

  if (isNone) {
    return (
      <div id={id} className={className} style={style}>
        {children}
      </div>
    );
  }

  const animClass = `scrollAnim_${animType}`;
  const revealClass = isRevealed ? "isRevealed" : "";

  const mergedStyle: React.CSSProperties = {
    ...style,
    ["--reveal-duration" as any]: `${durationMs}ms`,
    ["--reveal-delay" as any]: `${delayMs}ms`,
  };

  return (
    <div
      ref={containerRef}
      id={id}
      className={`scrollRevealContainer ${animClass} ${revealClass} ${className}`.trim()}
      style={mergedStyle}
    >
      {children}
    </div>
  );
}

