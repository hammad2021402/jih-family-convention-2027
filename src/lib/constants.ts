import type { TransportOption } from './types'

export const EVENT_TITLE = 'Family Convention 2027'
export const ORG_NAME = 'Jamaat-e-Islami Hind Khammam North'
export const ORG_SHORT = 'JIH Khammam North'
export const ADULT_FEE = 100

// Registration closes Saturday, 2 January 2027, 11:59:59 PM IST
export const REGISTRATION_DEADLINE_ISO = '2027-01-02T23:59:59+05:30'
export const REGISTRATION_DEADLINE_LABEL =
  'Registration closes Saturday, 2 January 2027, 11:59 PM'
export const EVENT_DATE_LABEL = 'Sunday, 3 January 2027, 9:00 AM'
export const VENUE_NAME = 'Velugumatla Urban Park, Khammam'
export const VENUE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Velugumatla+Urban+Park+Khammam+Telangana'

// Payment details (Zero-commission direct PhonePe Business Merchant P2M & Bank Transfer)
export const PAYMENT_CONFIG = {
  recipientName: 'CITY LIGHT HOUSE',
  upiId: 'Q027686729@ybl',
  phoneDisplay: '81792 94945',
  phoneDigits: '918179294945',
  bankAccountNumber: '[ADD_ACCOUNT_NUMBER]',
  bankIfscCode: '[ADD_IFSC_CODE]',
} as const

// Contacts
export const CONTACTS = {
  gents: {
    label: 'Gents Contact',
    name: 'Janab MD Yousuf Sharief',
    designation: 'Unit President',
    phoneDisplay: '81792 94945',
    phoneHref: 'tel:+918179294945',
    whatsappHref: 'https://wa.me/918179294945',
  },
  ladies: {
    label: 'Ladies Contact',
    name: 'Mohtarma Zehra Fathima',
    designation: 'Organisation Secretary',
    phoneDisplay: '96764 71786',
    phoneHref: 'tel:+919676471786',
    whatsappHref: 'https://wa.me/919676471786',
  },
} as const

export const WHATSAPP_ASK_URL =
  'https://wa.me/918179294945?text=Assalamu%20Alaikum%2C%20I%20have%20a%20question%20regarding%20Family%20Convention%202027%20(JIH%20Khammam%20North).'

// Placeholder link — replace with actual WhatsApp Group invite link
export const WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/KyefUoIlZ5D0JX5o8espUO'

export const ROLE_OPTIONS: string[] = [
  'Rukn (Arkan)',
  'Karkun',
  'SIO',
  'GIO',
  'ABTA',
  'MPJ',
  'JIH Khammam North member',
  'Family member of any of the above',
]

export const TRANSPORT_OPTIONS: TransportOption[] = [
  'Ballepally',
  'Indiranagar',
  'YSR Colony',
  'Own transport',
]

export const PROGRAMME_SCHEDULE = [
  {
    time: '10:00 AM – 1:00 PM',
    title: 'Deeni Ijtema',
    description: 'Inspiring Islamic discourse, family guidance, and spiritual reflection.',
    highlight: 'Chief Guest: Jb Dr. Mujahid Irfan',
    icon: 'book' as const,
  },
  {
    time: '1:00 PM onwards',
    title: 'Lunch & Refreshments',
    description: 'Warm community meal together with tea and snacks included for all registered attendees.',
    highlight: 'Complimentary tea & snacks',
    icon: 'utensils' as const,
  },
  {
    time: '2:00 PM – 4:00 PM',
    title: 'Recreation and Games',
    description: 'Healthy, family-friendly outdoor activities and games amidst the park greenery.',
    highlight: 'For elders, youth & children',
    icon: 'sparkles' as const,
  },
] as const

export const QURAN_VERSE = {
  surah: 'Surah Aal-e-Imran 3:104',
  arabic:
    'وَلْتَكُن مِّنكُمْ أُمَّةٌ يَدْعُونَ إِلَى الْخَيْرِ وَيَأْمُرُونَ بِالْمَعْرُوفِ وَيَنْهَوْنَ عَنِ الْمُنكَرِ ۚ وَأُولَٰئِكَ هُمُ الْمُفْلِحُونَ',
  urdu:
    'اور تم میں سے ایک جماعت ایسی ہونی چاہیے جو بھلائی کی طرف بلائے اور نیکی کا حکم دے اور برائی سے روکے، اور یہی لوگ فلاح پانے والے ہیں۔',
  english:
    'And let there be [arising] from you a nation inviting to [all that is] good, enjoining what is right and forbidding what is wrong, and those will be the successful.',
} as const
