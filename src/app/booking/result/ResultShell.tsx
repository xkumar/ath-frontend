import type { ReactNode } from "react";

/** The frame of the payment result page, the same for the loading skeleton and every answer so nothing moves when the result arrives. */
export function ResultShell({ children, busy }: { children: ReactNode; busy?: boolean }) {
  return (
    <main className="tp" id="top">
      <div className="tp-wrap rs-wrap">
        <div className="rs-card" role="status" aria-live="polite" aria-busy={busy || undefined}>
          {children}
        </div>
      </div>
    </main>
  );
}

/** Grey shimmering bars where the title, text and button will be. */
export function ResultSkeleton() {
  return (
    <ResultShell busy>
      <span className="rs-sk rs-sk-t" />
      <span className="rs-sk rs-sk-p" />
      <span className="rs-sk rs-sk-p rs-sk-p2" />
      <span className="rs-sk rs-sk-b" />
    </ResultShell>
  );
}
