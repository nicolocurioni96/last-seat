"use client";

import Link from "next/link";
import { useEffect } from "react";

const themeKey = "last-seat-theme";

export default function Topbar({ operator = false }: { operator?: boolean }) {
  useEffect(() => {
    try {
      const saved = localStorage.getItem(themeKey);
      if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
    } catch {
      // The system theme still works when storage is unavailable.
    }
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const current = root.dataset.theme ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem(themeKey, next);
    } catch {
      // The choice remains active on the current page.
    }
  }

  return (
    <header className="topbar">
      <Link className="wordmark" href="/">Last Seat</Link>
      <nav className="topbar-actions" aria-label="Page options">
        <Link href={operator ? "/" : "/operator"}>{operator ? "Customer view" : "Operator"}</Link>
        <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label="Toggle light and dark mode" title="Toggle light and dark mode">
          <span aria-hidden="true">◐</span>
        </button>
      </nav>
    </header>
  );
}
