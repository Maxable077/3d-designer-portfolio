"use client";

import Script from "next/script";
import { useEffect } from "react";
import { useCookieConsent } from "@/lib/cookie-consent";
import { GOOGLE_ADS_ID, updateGoogleAdsConsent } from "@/lib/google-ads";

// The banner asks for measurement only, so ad personalisation stays denied after "Accept".
const GRANTED = "{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'denied',analytics_storage:'granted'}";
const DENIED = "{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'}";

/**
 * Loads the Google tag only after the visitor chose "Accept".
 * Before that nothing is requested from Google and nothing is rendered.
 */
export function ConsentScripts() {
  const consent = useCookieConsent();

  // A tag that was loaded earlier in this page view stays in the page, so a later
  // change of mind (Cookie settings, then "Essential only") must reach it as well.
  useEffect(() => {
    if (consent === "unknown") return;
    updateGoogleAdsConsent(consent === "accepted");
  }, [consent]);

  if (consent !== "accepted") return null;

  return (
    <>
      <Script id="google-ads-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',${DENIED});gtag('consent','update',${GRANTED});gtag('js',new Date());gtag('config','${GOOGLE_ADS_ID}');`}
      </Script>
      <Script
        id="google-ads-tag"
        src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
        strategy="afterInteractive"
      />
    </>
  );
}
