import LandingNavbar from '../components/landing/LandingNavbar.jsx';
import HeroSection from '../components/landing/HeroSection.jsx';
import TrustSection from '../components/landing/TrustSection.jsx';
import FeaturesSection from '../components/landing/FeaturesSection.jsx';
import HowItWorksSection from '../components/landing/HowItWorksSection.jsx';
import AnalyticsShowcase from '../components/landing/AnalyticsShowcase.jsx';
import StatsSection from '../components/landing/StatsSection.jsx';
import PricingSection from '../components/landing/PricingSection.jsx';
import TestimonialsSection from '../components/landing/TestimonialsSection.jsx';
import FAQSection from '../components/landing/FAQSection.jsx';
import CTASection from '../components/landing/CTASection.jsx';
import LandingFooter from '../components/landing/LandingFooter.jsx';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 antialiased selection:bg-orange-500/30 selection:text-white">
      <LandingNavbar />
      <main>
        <HeroSection />
        <TrustSection />
        <FeaturesSection />
        <HowItWorksSection />
        <AnalyticsShowcase />
        <StatsSection />
        <PricingSection />
        <TestimonialsSection />
        <FAQSection />
        <CTASection />
      </main>
      <LandingFooter />
    </div>
  );
}
