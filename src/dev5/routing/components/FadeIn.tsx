"use client";
import { useEffect, useState, type ReactNode } from "react";

/** Smoothly fades and slides content in on mount with optional stagger delay. */
export default function FadeIn({
  children,
  delayMs = 0,
  className = "",
}: {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    const frame = requestAnimationFrame(() => {
      if (delayMs > 0) {
        timer = window.setTimeout(() => setShown(true), delayMs);
      } else {
        setShown(true);
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [delayMs]);

  return (
    <div
      className={`transition-all duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
        shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}