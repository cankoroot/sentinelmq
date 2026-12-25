import { HeaderHero } from "@/components/HeaderHero";
import { MetricsStrip } from "@/components/MetricsStrip";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { QueueSimulator } from "@/components/QueueSimulator";
import { TechnicalSummary } from "@/components/TechnicalSummary";
import { SqlSnippet } from "@/components/SqlSnippet";
import { AdrSection } from "@/components/AdrSection";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 sm:px-6 lg:px-8">
      <HeaderHero />
      <MetricsStrip />
      <ArchitectureDiagram />
      <QueueSimulator />
      <TechnicalSummary />
      <SqlSnippet />
      <AdrSection />
      <Footer />
    </main>
  );
}
