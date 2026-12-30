import { useState } from 'react'
import { FloatingWhatsApp } from '../components/FloatingWhatsApp'
import { FooterSection } from '../components/FooterSection'
import { HeroSection } from '../components/HeroSection'
import { LiveTracker } from '../components/LiveTracker'
import { Navbar } from '../components/Navbar'
import { ProgrammeSection } from '../components/ProgrammeSection'
import { RegistrationForm } from '../components/RegistrationForm'
import { VenueSection } from '../components/VenueSection'

export function LandingPage() {
  const [trackerRefreshTrigger, setTrackerRefreshTrigger] = useState(0)

  return (
    <div className="min-h-screen bg-cream-50 text-slate-800">
      <Navbar />
      <main>
        <HeroSection />
        <LiveTracker refreshTrigger={trackerRefreshTrigger} />
        <ProgrammeSection />
        <VenueSection />
        <RegistrationForm
          onRegistered={() => setTrackerRefreshTrigger((n) => n + 1)}
        />
      </main>
      <FooterSection />
      <FloatingWhatsApp />
    </div>
  )
}
