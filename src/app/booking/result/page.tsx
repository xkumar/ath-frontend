import type { Metadata } from "next";
import { Suspense } from "react";
import { LazyImages } from "@/components/LazyImages";
import { pageMeta } from "@/lib/seo";
import ResultClient from "./ResultClient";
import { ResultSkeleton } from "./ResultShell";
import "../../mockup-pages.css";

export const metadata: Metadata = pageMeta({ title: "Your payment", path: "/booking/result/", noindex: true, follow: false });

export default function BookingResult() {
  return (
    <Suspense fallback={<ResultSkeleton />}>
      <ResultClient />
      <LazyImages />
    </Suspense>
  );
}
