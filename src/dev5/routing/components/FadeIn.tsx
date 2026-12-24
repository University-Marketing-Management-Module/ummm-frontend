"use client";
import { useEffect, useState, type ReactNode } from "react";

/** Fades and slides its content in when it first appears (Tailwind only). */
export default function FadeIn({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState(false);
  // Switch classes one frame after mounting, so the browser animates the change
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className={`transition duration-300 ease-out motion-reduce:transition-none ${
      shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}>
      {children}
    </div>
  );
}