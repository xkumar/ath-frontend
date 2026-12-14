/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import { preconnect } from "react-dom";

const ORIGIN = "https://www.chatbase.co";

export type AdChatText = { botId: string; name: string; status: string; greeting: string; questions: string[]; placeholder: string; disclaimer: string; newLabel: string; endLabel: string };

/** The Chatbase chat of the ad page, under our own header. The page's wording is sent to the widget when it says it is ready. */
export function AdChat({ botId, name, status, greeting, questions, placeholder, disclaimer, newLabel, endLabel }: AdChatText) {
  const frame = useRef<HTMLIFrameElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);   // false: the clear layer is over the messages, so the page scrolls
  preconnect(ORIGIN);   // the connection to the widget is opened before it is asked for
  const settings = JSON.stringify({ greeting, questions, placeholder, disclaimer });

  useEffect(() => {
    const bot = frame.current;
    if (!bot) return;
    const s = JSON.parse(settings) as { greeting: string; questions: string[]; placeholder: string; disclaimer: string };
    let later: ReturnType<typeof setTimeout>;
    const onMessage = (e: MessageEvent) => {
      if (e.source !== bot.contentWindow || e.origin !== ORIGIN || e.data?.type !== "iframeReady") return;
      bot.contentWindow?.postMessage({ type: "setOptions", params: { hideHeader: true, messagePlaceholder: s.placeholder, footer: s.disclaimer, suggestedMessages: s.questions } }, ORIGIN);
      bot.contentWindow?.postMessage({ type: "setInitialMessages", messages: [s.greeting] }, ORIGIN);
      later = setTimeout(() => setReady(true), 300);
    };
    window.addEventListener("message", onMessage);
    // the address is set only now, so the widget's "ready" message cannot arrive before we listen for it
    bot.src = `${ORIGIN}/chatbot-iframe/${encodeURIComponent(botId)}`;
    const anyway = setTimeout(() => setReady(true), 10000);
    return () => {
      window.removeEventListener("message", onMessage);
      clearTimeout(anyway);
      clearTimeout(later);
    };
  }, [botId, settings]);

  useEffect(() => {
    const guard = () => setOpen(false);
    const closeMenu = (e?: Event) => {
      if (menu.current && !(e?.target instanceof Node && menu.current.contains(e.target))) menu.current.open = false;
    };
    const blur = () => closeMenu();   // a click into the chat
    window.addEventListener("scroll", guard, { passive: true });
    window.addEventListener("blur", blur);
    document.addEventListener("click", closeMenu);
    return () => {
      window.removeEventListener("scroll", guard);
      window.removeEventListener("blur", blur);
      document.removeEventListener("click", closeMenu);
    };
  }, []);

  const reset = (endConversation: boolean) => {
    frame.current?.contentWindow?.postMessage({ type: "resetChat", endConversation }, ORIGIN);
    if (menu.current) menu.current.open = false;
  };

  return (
    <div className="ad-chat" id="chat" onMouseLeave={() => setOpen(false)}>
      <div className="ad-chat-hd">
        <div className="ad-av">
          <img src="/ace-logo-white.svg" alt="" />
        </div>
        <b>{name}</b>
        <span className="ad-status">{status}</span>
        <details className="ad-menu" ref={menu}>
          <summary aria-label="Chat menu">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="5" cy="12" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="19" cy="12" r="2" />
            </svg>
          </summary>
          <div>
            <button type="button" onClick={() => reset(false)}>{newLabel}</button>
            <button type="button" onClick={() => reset(true)}>{endLabel}</button>
          </div>
        </details>
      </div>
      {open ? null : <div className="ad-shield" aria-hidden="true" onClick={() => setOpen(true)} />}
      {/* the shape of the chat while the widget loads: greeting, suggested questions, typing box */}
      <div className={ready ? "ad-skel off" : "ad-skel"} role="status" aria-label={ready ? undefined : "Loading chat"} aria-hidden={ready}>
        <i className="ad-sk-hello" />
        <div>
          {questions.map((q, i) => (
            <i key={i} className="ad-sk-q" style={{ width: `${q.length + 4}ch` }} />
          ))}
        </div>
        <i className="ad-sk-input" />
        <i className="ad-sk-note" />
      </div>
      <iframe ref={frame} className={ready ? "on" : undefined} title={`Chat with ${name}`} allow="microphone" />
    </div>
  );
}
