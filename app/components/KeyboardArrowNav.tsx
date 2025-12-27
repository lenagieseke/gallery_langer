"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

type KeyboardArrowNavProps = {
  prevHref?: string | null;
  nextHref?: string | null;
};

export default function KeyboardArrowNav({ prevHref, nextHref }: KeyboardArrowNavProps) {
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Don’t hijack typing in inputs/textareas/contenteditable
      const target = e.target as HTMLElement | null;
      const isTypingTarget =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          (target as any).isContentEditable);

      if (isTypingTarget) return;

      if (e.key === "ArrowLeft" && prevHref) {
        e.preventDefault();
        router.push(prevHref);
      }

      if (e.key === "ArrowRight" && nextHref) {
        e.preventDefault();
        router.push(nextHref);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router, prevHref, nextHref]);

  return null; // invisible helper
}