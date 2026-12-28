"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

export function OpenAtTop() {
  const path = usePathname();
  const shown = useRef(path);
  const restored = useRef<string>(null);

  useEffect(() => {
    const listeners = new AbortController();
    addEventListener("popstate", () => (restored.current = location.pathname), { signal: listeners.signal });
    return () => listeners.abort();
  }, []);

  useLayoutEffect(() => {
    if (shown.current === path) return;
    shown.current = path;
    if (restored.current !== path) scrollTo(0, 0);
    restored.current = null;
  }, [path]);
  return null;
}
