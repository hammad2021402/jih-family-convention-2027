export type TransportOption =
  | 'Ballepally'
  | 'Indiranagar'
  | 'YSR Colony'
  | 'Own transport'

export type RegistrationStatus = 'PENDING' | 'VERIFIED' | 'MISMATCH'

export interface Registration {
  id: string
  ref_id: string
  full_name: string
  whatsapp: string
  role: string
  adults_count: number
  children_count: number
  attendee_names: string | null
  transport: TransportOption
  amount: number
  payer_app_name: string
  utr_number: string
  status: RegistrationStatus
  verified_at: string | null
  created_at: string
}

export interface NewRegistrationInput {
  ref_id: string
  full_name: string
  whatsapp: string
  role: string
  adults_count: number
  children_count: number
  attendee_names: string
  transport: TransportOption
  amount: number
  payer_app_name: string
  utr_number: string
  status: 'PENDING'
}

export interface PublicStatRow {
  transport: string
  total_families: number
  total_adults: number
  total_children: number
}

export interface RegistrationFormDraft {
  fullName: string
  whatsapp: string
  role: string
  adultsCount: number
  childrenCount: number
  attendeeNames: string
  transport: TransportOption
}

/**
 * Ticket record returned by the public `get_tickets_by_phone` RPC.
 * Supports both `registrations` column names (`whatsapp`, `role`, `amount`)
 * and aliased RPC column names (`phone`, `area`, `total_amount`).
 */
export type TicketRecord = Pick<
  Registration,
  'ref_id' | 'full_name' | 'adults_count' | 'children_count' | 'transport' | 'status'
> & {
  id?: string
  whatsapp?: string | null
  phone?: string | null
  role?: string | null
  area?: string | null
  amount?: number | null
  total_amount?: number | null
  attendee_names?: string | null
  payer_app_name?: string | null
  utr_number?: string | null
  verified_at?: string | null
  created_at?: string | null
}
