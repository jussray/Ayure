"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { bindExampleShortlist } from "./example-shortlist-dom";

export default function ExampleShortlist({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (root) return bindExampleShortlist(root);
  }, []);
  return (
    <div ref={rootRef}>
      {children}
      <section className="example-shortlist" aria-label="Example shortlist">
        <h2>Example shortlist</h2>
        <p>Keep these illustrated examples together during this visit. This shortlist clears when you leave or reload the page. No account, browser storage, or live property is involved.</p>
        <p data-shortlist-status role="status" aria-live="polite">No examples selected. Shortlist is unavailable until the page finishes loading.</p>
        <button type="button" className="outline-button" data-shortlist-clear disabled>Clear example shortlist</button>
      </section>
    </div>
  );
}
