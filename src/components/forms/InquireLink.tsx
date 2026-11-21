"use client";

import type { ReactNode } from "react";
import { useInquiry } from "./InquiryModal";

/** A link that opens the inquiry pop-up (it still points at the departures section if scripts are off). */
export function InquireLink({ className, children }: { className?: string; children: ReactNode }) {
  const { open, available } = useInquiry();
  return (
    <a
      className={className}
      href="#tp-departures"
      onClick={(e) => {
        // no form to show (it could not be loaded): the link does what it says and goes to the departures
        if (!available) return;
        e.preventDefault();
        open();
      }}
    >
      {children}
    </a>
  );
}
