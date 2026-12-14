import Script from "next/script";

/**
 * Google Tag Manager, when its ID is filled in (Site settings > Tracking). Analytics, ads and other tags are added inside
 * Tag Manager. The ID is checked again here because it becomes part of a script.
 */
export function GoogleTag({ id }: { id?: string | null }) {
  if (!id || !/^GTM-[A-Z0-9]{4,12}$/.test(id)) return null;
  return (
    <Script id="gtm" strategy="afterInteractive">{`
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;
j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${id}');
`}</Script>
  );
}
