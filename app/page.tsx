import type { Metadata } from "next";

import { PageShell } from "@/components/page-shell";
import { ScrollMotion } from "@/components/scroll-motion";
import { Agents } from "@/components/sections/agents";
import { Career } from "@/components/sections/career";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { Proof } from "@/components/sections/proof";
import { Recommendations } from "@/components/sections/recommendations";
import { Services } from "@/components/sections/services";
import { homeJsonLd, jsonLdString } from "@/lib/structured-data";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <PageShell>
      <Hero />
      <Career />
      <Services />
      <Proof />
      <Agents />
      <Recommendations />
      <Contact />
      <ScrollMotion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd()) }} />
    </PageShell>
  );
}
