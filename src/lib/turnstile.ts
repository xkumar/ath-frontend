export type TurnstileApi = { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void };
export const turnstile = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile;

/** Loads Cloudflare's "I am human" check once and calls back when it is ready. */
export function loadTurnstile(cb: () => void) {
  if (turnstile()) return cb();
  const existing = document.getElementById("cf-turnstile-js");
  if (existing) {
    const t = setInterval(() => {
      if (turnstile()) {
        clearInterval(t);
        cb();
      }
    }, 150);
    return;
  }
  const s = document.createElement("script");
  s.id = "cf-turnstile-js";
  s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  s.async = true;
  s.onload = cb;
  document.head.appendChild(s);
}
