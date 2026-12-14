import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import "@/components/shell/shell.css";
import { fontVariables } from "./fonts";
import { CookieConsent } from "@/components/CookieConsent";
import { Footer } from "@/components/Footer";
import { HubMeter } from "@/components/HubMeter";
import { MotionPauseProvider } from "@/components/motion/MotionPauseProvider";
import { Navbar } from "@/components/Navbar";
import { OrganizationJsonLd } from "@/components/OrganizationJsonLd";
import { ConsentScripts } from "@/components/shell/ConsentScripts";
import { MobileActionBar } from "@/components/shell/MobileActionBar";
import { SkipLink } from "@/components/shell/SkipLink";
import { bingVerificationMetadata, createPageMetadata, PAGE_SEO } from "@/lib/seo";
import { WEBSITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(WEBSITE_URL),
  ...createPageMetadata({
    title: PAGE_SEO.home.title,
    description: PAGE_SEO.home.description,
    path: "/",
  }),
  verification: {
    google: "TfGWVAjnZf-uJRp8ydPzGQMJ4iJw8IFL1Jf36lScRQ8",
    other: {
      // ChatGPT business profile (ownership of populique.com).
      "business-profile-verification": "TA69d84GO8bloz7BT6gd29kcwujx34QJwh8duEP_Jkc",
      ...bingVerificationMetadata()?.other,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF9F6",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB" className={fontVariables}>
      <body className="flex min-h-dvh flex-col bg-paper text-ink antialiased">
        <SkipLink />
        <MotionPauseProvider>
          {/* First in the tab order (it is position: fixed, so its place here changes nothing on screen). */}
          <CookieConsent />
          <Navbar />
          {/* Opaque, clipped and rounded at the bottom: every page ends in one large edge
              over the dark footer, whatever its last block is. overflow-clip (not hidden)
              keeps position: sticky working inside the page. */}
          <main
            id="main"
            tabIndex={-1}
            className="relative flex-1 overflow-clip rounded-b-section bg-paper"
          >
            {children}
          </main>
          <Footer />
          <MobileActionBar />
        </MotionPauseProvider>
        <ConsentScripts />
        <Analytics />
        <HubMeter />
        <OrganizationJsonLd />
      </body>
    </html>
  );
}
