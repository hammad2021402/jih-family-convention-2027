import { MessageCircle } from 'lucide-react'
import { WHATSAPP_ASK_URL } from '../lib/constants'

export function FloatingWhatsApp() {
  return (
    <a
      href={WHATSAPP_ASK_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#1f8a4c] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-950/25 ring-2 ring-white/80 transition-all hover:scale-[1.03] hover:bg-[#19733f] active:scale-[0.98] sm:bottom-6 sm:right-6"
      aria-label="Any doubt? Ask JIH Khammam North on WhatsApp"
    >
      <MessageCircle className="h-5 w-5 shrink-0 fill-white/15" />
      <span className="hidden sm:inline">Any doubt? Ask JIH Khammam North</span>
      <span className="sm:hidden">Ask us</span>
    </a>
  )
}
