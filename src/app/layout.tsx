import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./mockup.css";
import "./globals.css";
import { Footer } from "@/components/site/Footer";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getForm } from "@/lib/forms";
import { getMenus, navFromMenu } from "@/lib/menus";
import { bestSellerSlugs, getHome, getTripLinks, type TripLink } from "@/lib/home";
import { IconProvider } from "@/icons/Icon";
import { getIcons } from "@/lib/icons";
import { getContacts } from "@/lib/site";
import { ChatWidget } from "@/components/ChatWidget";
import { JsonLd } from "@/components/JsonLd";
import { siteGraph } from "@/lib/schema";
import { SITE_URL } from "@/lib/siteUrl";
import { AdminBar } from "@/components/site/AdminBar";
import { Suspense } from "react";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

/** Link previews (Open Graph, canonical) are built from SITE_URL: set NEXT_PUBLIC_SITE_URL to the real domain in production, or to a tunnel address to test shared previews while developing. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Ace the Himalaya | Trekking in Nepal", template: "%s | Ace the Himalaya" },
  description: "Premier trekking company in Nepal. Local Himalayan experts since 2006.",
  applicationName: "Ace the Himalaya",
  openGraph: { type: "website", siteName: "Ace the Himalaya", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#000000" };

const HDR_AWAY = `try{var n=performance.getEntriesByType("navigation")[0];if(n&&(n.type==="reload"||n.type==="back_forward")&&sessionStorage.getItem("ath-away:"+location.pathname)==="1")document.documentElement.setAttribute("data-hdr-away","")}catch(e){}`;

// `display: contents` keeps the header sticky and the layout identical to the mockup.

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [menus, contacts, newsletterForm, icons, home, links] = await Promise.all([getMenus(), getContacts(), getForm("newsletter"), getIcons(), getHome(), getTripLinks()]);
  // the trips of the Best Sellers tab, for the "popular trips" of the header search
  const popular = bestSellerSlugs(home).map((slug) => links.find((l) => l.slug === slug)).filter((l): l is TripLink => !!l);
  const nav = navFromMenu(menus["header"]) ?? [];
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>
        {/* On a refresh or a back/forward visit the browser puts the page back where it was: if it was scrolled, the header starts hidden (set before the first paint), so it never flashes. See SiteHeader. */}
        <script dangerouslySetInnerHTML={{ __html: HDR_AWAY }} />
        <IconProvider icons={icons}>
        <JsonLd data={siteGraph(contacts)} />
        <div className="frame" id="frame">
          <div className="scroller" id="scroller">
            <SiteHeader nav={nav} experts={contacts.experts} email={contacts.email} offer={contacts.offer} popular={popular} />
            {children}
            <Footer menus={menus} footer={contacts.footer} newsletterForm={newsletterForm} />
          </div>
        </div>
        <script dangerouslySetInnerHTML={{ __html: `window.__API=${JSON.stringify(process.env.NEXT_PUBLIC_API_DIRECT === "1" ? (process.env.NEXT_PUBLIC_API_URL ?? "") : "")}` }} />
        </IconProvider>
        <ChatWidget />
        {/* the address of a page not built ahead is only known in the browser, hence the Suspense */}
        <Suspense fallback={null}>
          <AdminBar />
        </Suspense>
      </body>
    </html>
  );
}
