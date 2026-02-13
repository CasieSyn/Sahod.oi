import { Plus_Jakarta_Sans } from "next/font/google";
import { LandingNav } from "./landing-nav";
import { HeroSection } from "./hero-section";
import { FeatureDeepDive } from "./feature-deep-dive";
import { ComparisonSection } from "./comparison-section";
import { HowItWorksSection } from "./how-it-works-section";
import { PricingSection } from "./pricing-section";
import { FaqSection } from "./faq-section";
import { CtaSection } from "./cta-section";
import { LandingFooter } from "./landing-footer";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700", "800"],
});

export function LandingPage() {
  return (
    <div className={`${jakarta.variable} min-h-screen bg-background`}>
      <LandingNav />
      <main>
        <HeroSection />
        <FeatureDeepDive />
        <ComparisonSection />
        <HowItWorksSection />
        <PricingSection />
        <FaqSection />
        <CtaSection />
      </main>
      <LandingFooter />
    </div>
  );
}
