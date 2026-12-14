"use client";

import { useInquiry } from "@/components/forms/InquiryModal";

/** The "Inquire now" button of the ad page: opens the inquiry pop-up, or goes to the contact page if the form is not there. */
export function AdInquire({ label }: { label: string }) {
  const { open, available } = useInquiry();
  // eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load, so the site header and chat come back
  if (!available) return <a className="ad-btn" href="/contact-us/">{label}</a>;
  return (
    <button type="button" className="ad-btn" onClick={open}>
      {label}
    </button>
  );
}
