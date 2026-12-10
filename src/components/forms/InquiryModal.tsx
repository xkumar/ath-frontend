"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { FormDefinition } from "@/lib/forms";
import { InquiryForm, type InquiryFormHandle } from "./InquiryForm";
import { Icon } from "@/icons/Icon";

const Ctx = createContext<{ open: () => void; available: boolean }>({ open: () => {}, available: false });
export const useInquiry = () => useContext(Ctx);

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The "Inquire now" pop-up. Any component can open it with `useInquiry().open()`. */
export function InquiryProvider({ form, tripTitle, tripSlug, children }: { form?: FormDefinition | null; tripTitle: string; tripSlug: string; children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const formRef = useRef<InquiryFormHandle>(null);
  const opener = useRef<HTMLElement | null>(null);

  const open = useCallback(() => {
    if (!form) return;
    opener.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, [form]);
  const close = useCallback(() => {
    setOpen(false);
    opener.current?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    document.getElementById("frame")?.classList.toggle("lock", isOpen);
    if (!isOpen) return;
    formRef.current?.start();
    const t = setTimeout(() => formRef.current?.focusFirst(), 30);
    return () => clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // an open country list closes first (the picker handles its own Escape)
        if (box.current?.querySelector(".inq-cb.open")) return;
        e.preventDefault();
        close();
      } else if (e.key === "Tab" && box.current) {
        const items = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (!box.current.contains(active)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  return (
    <Ctx.Provider value={{ open, available: !!form }}>
      {children}
      {form ? (
        <div className="inq inq-ui" id="inq" hidden={!isOpen} role="dialog" aria-modal="true" aria-labelledby="inq-h" onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="inq-box" ref={box}>
            <button className="inq-x" type="button" id="inq-x" aria-label="Close the inquiry form" onClick={close}>
              <Icon name="ui-close" />
            </button>
            <InquiryForm
              ref={formRef}
              form={form}
              idPrefix="inq"
              tripTitle={tripTitle}
              tripSlug={tripSlug}
              onClose={close}
              header={
                <>
                  <p className="inq-eyebrow">Make an inquiry for</p>
                  <p id="inq-h" className="inq-title">{tripTitle}</p>
                </>
              }
            />
          </div>
        </div>
      ) : null}
    </Ctx.Provider>
  );
}

/** The form inside the Private trip tab. It starts (timer, human check) the first time the tab is shown. */
export function InlineInquiry({ form, visible, tripTitle, tripSlug, className = "inq-inline", idPrefix = "pt" }: { form: FormDefinition; visible: boolean; tripTitle: string; tripSlug: string; className?: string; idPrefix?: string }) {
  const ref = useRef<InquiryFormHandle>(null);
  const started = useRef(false);
  useEffect(() => {
    if (visible && !started.current) {
      started.current = true;
      ref.current?.start();
    }
  }, [visible]);
  return (
    <div className={`inq-ui ${className}`}>
      <InquiryForm ref={ref} form={form} idPrefix={idPrefix} tripTitle={tripTitle} tripSlug={tripSlug} />
    </div>
  );
}
