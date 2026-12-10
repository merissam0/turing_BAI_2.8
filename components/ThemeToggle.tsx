"use client";

import { useLayoutEffect } from "react";

const COOKIE = "theme";

// Light/dark switch. The root layout's inline script sets data-theme on <html> before first paint
// (saved cookie, else the system setting); this button flips it and saves the choice in a cookie.
// Both labels are rendered and CSS shows the right one, so server and client markup always match.
export default function ThemeToggle() {
  // React clears attributes it doesn't manage when Strict Mode remounts in development; re-apply the theme.
  // Same rule as the inline script in app/layout.tsx (saved cookie, else system setting): keep the two in sync.
  useLayoutEffect(() => {
    const m = document.cookie.match(/(?:^|; )theme=(light|dark)/);
    const theme = m
      ? m[1]
      : window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    document.documentElement.setAttribute("data-theme", theme);
  }, []);

  function toggle() {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    document.cookie = `${COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="label-caps min-h-11 px-2 hover:text-accent"
    >
      <span className="theme-to-dark">Dark</span>
      <span className="theme-to-light">Light</span>
    </button>
  );
}
