import type { ComponentType } from "react";
import { DefaultTemplate } from "@/components/pages/templates/DefaultTemplate";
import { AboutTemplate } from "@/components/pages/templates/AboutTemplate";
import { ContactTemplate } from "@/components/pages/templates/ContactTemplate";
import { BlogTemplate } from "@/components/pages/templates/BlogTemplate";
import { TeamTemplate } from "@/components/pages/templates/TeamTemplate";
import { OffersTemplate } from "@/components/pages/templates/OffersTemplate";
import { WhyTemplate } from "@/components/pages/templates/WhyTemplate";
import { FleetsTemplate } from "@/components/pages/templates/FleetsTemplate";
import { NewsletterTemplate } from "@/components/pages/templates/NewsletterTemplate";
import { ReviewsTemplate } from "@/components/pages/templates/ReviewsTemplate";
import { ResponsibleTravelTemplate } from "@/components/pages/templates/ResponsibleTravelTemplate";
import { ResponsibleProjectTemplate } from "@/components/pages/templates/ResponsibleProjectTemplate";
import { PolicyTemplate } from "@/components/pages/templates/PolicyTemplate";
import { LegalDocumentsTemplate } from "@/components/pages/templates/LegalDocumentsTemplate";
import { AffiliationsTemplate } from "@/components/pages/templates/AffiliationsTemplate";
import { AwardsTemplate } from "@/components/pages/templates/AwardsTemplate";
import { BookWithConfidenceTemplate } from "@/components/pages/templates/BookWithConfidenceTemplate";
import { VideoReviewsTemplate } from "@/components/pages/templates/VideoReviewsTemplate";
import { FindTripsTemplate } from "@/components/pages/templates/FindTripsTemplate";
import { AdLandingTemplate } from "@/components/pages/templates/AdLandingTemplate";
import type { CmsPage } from "@/lib/pages";

/** One React layout per page template; the keys match backend/app/Support/PageTemplates/PageTemplates.php. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const TEMPLATES: Record<string, ComponentType<{ page: CmsPage<any, any> }>> = {
  default: DefaultTemplate,
  "video-reviews": VideoReviewsTemplate,
  offers: OffersTemplate,
  blog: BlogTemplate,
  team: TeamTemplate,
  about: AboutTemplate,
  contact: ContactTemplate,
  "why-ace": WhyTemplate,
  fleets: FleetsTemplate,
  "book-with-confidence": BookWithConfidenceTemplate,
  awards: AwardsTemplate,
  affiliations: AffiliationsTemplate,
  "legal-documents": LegalDocumentsTemplate,
  policy: PolicyTemplate,
  "responsible-travel": ResponsibleTravelTemplate,
  "responsible-project": ResponsibleProjectTemplate,
  reviews: ReviewsTemplate,
  newsletter: NewsletterTemplate,
  "find-trips": FindTripsTemplate,
  "ad-landing": AdLandingTemplate,
};
