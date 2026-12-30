import { MessageCircle } from 'lucide-react'
import { WHATSAPP_ASK_URL } from '../lib/constants'

export function FloatingWhatsApp() {
  return (
    <a
      href={WHATSAPP_ASK_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 right-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#1f8a4c] text-sm font-semibold text-white shadow-lg shadow-emerald-950/25 ring-2 ring-white/80 transition-all hover:scale-[1.04] hover:bg-[#19733f] active:scale-[0.97] sm:bottom-6 sm:right-6 sm:h-auto sm:w-auto sm:gap-2.5 sm:px-4 sm:py-3"
      aria-label="Any doubt? Ask JIH Khammam North on WhatsApp"
    >
      <MessageCircle className="h-5 w-5 shrink-0 fill-white/15" />
      <span className="hidden sm:inline">Any doubt? Ask JIH Khammam North</span>
    </a>
  )
}
