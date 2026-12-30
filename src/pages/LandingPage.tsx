import { FloatingWhatsApp } from '../components/FloatingWhatsApp'
import { FooterSection } from '../components/FooterSection'
import { HeroSection } from '../components/HeroSection'
import { LiveTracker } from '../components/LiveTracker'
import { Navbar } from '../components/Navbar'
import { ProgrammeSection } from '../components/ProgrammeSection'
import { VenueSection } from '../components/VenueSection'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-cream-50 text-slate-800">
      <Navbar />
      <main>
        <HeroSection />
        <LiveTracker />
        <ProgrammeSection />
        <VenueSection />
      </main>
      <FooterSection />
      <FloatingWhatsApp />
    </div>
  )
}
