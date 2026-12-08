import { JsonLd } from "@/components/JsonLd";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeStatement } from "@/components/home/HomeStatement";
import { SelectedStudies } from "@/components/home/SelectedStudies";
import { WhatWeMake } from "@/components/home/WhatWeMake";
import { FaqSection } from "@/components/sections/FaqSection";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { StudioNote } from "@/components/sections/StudioNote";
import { TextLink } from "@/components/ui/TextLink";
import { getRoute } from "@/data/navigation";
import { staticPageMetadata, websiteJsonLd } from "@/lib/seo";

export const metadata = staticPageMetadata("home");

// Eight blocks: the seven below and the closing block, which the footer renders.
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeStatement />
      <SelectedStudies />
      <WhatWeMake />
      <ProcessSteps
        detail="summary"
        tone="light"
        action={
          <TextLink href={`${getRoute("services").path}#process`}>
            What you send and what you get
          </TextLink>
        }
      />
      <StudioNote variant="short" tone="alt" />
      <FaqSection page="home" />
      <JsonLd data={websiteJsonLd()} />
    </>
  );
}
