import skmAnime from '@/assets/skm-boy.jpg'

export const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact', to: '/contact' },
]

export const heroStats = [
  { value: '19,000+', label: 'Verified providers' },
  { value: '120k+', label: 'Jobs completed' },
  { value: '4.8★', label: 'Average rating' },
  { value: '2', label: 'Countries · Nepal & India' },
]

export const howItWorks = [
  {
    icon: '🔍',
    title: 'Find a service',
    text: 'Browse 50+ verified services across home, electrical, vehicles, tech and more.',
  },
  {
    icon: '🤝',
    title: 'Match with a provider',
    text: 'Instant matching with KYC-verified, background-checked providers near you.',
  },
  {
    icon: '✅',
    title: 'Pay & review',
    text: 'Fixed or quote pricing, safe payments, and review the job when it is done.',
  },
]

export const features = [
  { icon: '🛡️', title: 'KYC-verified providers', text: 'Every provider passes identity checks — citizenship or Aadhaar/PAN — before going live.' },
  { icon: '💳', title: 'Safe payments', text: 'eSewa & Khalti in Nepal, Razorpay & UPI in India. Money only moves when the job is done.' },
  { icon: '🌍', title: 'Local, per country', text: 'Nepal and India run fully isolated markets with their own currency, pricing and admins.' },
  { icon: '⏱️', title: '24/7 support', text: 'Real humans on phone, chat and email — plus an in-app dispute and escalation path.' },
]

export const testimonials = [
  {
    name: 'Asha Pandey',
    role: 'Homeowner · Kathmandu',
    stars: 5,
    text: 'Booked a plumber at 7am — a verified provider arrived by 8. Fixed everything and the price matched the quote exactly.',
  },
  {
    name: 'Rohan Verma',
    role: 'Small Business · Delhi',
    stars: 5,
    text: 'Sewa Direct handles our office cleaning and AC servicing for 6 branches. Invoices, contracts, everything in one console.',
  },
  {
    name: 'Sunita Rana',
    role: 'Mom · Pokhara',
    stars: 4,
    text: 'The full-time maid we found is wonderful — background check gave us real peace of mind.',
  },
]

export const galleryCategories = ['Home', 'Electrical', 'Vehicles', 'Tech', 'Beauty', 'Moving'] as const

export const galleryItems = [
  { id: 1, category: 'Home', title: 'Kitchen deep-cleaning session', seed: 'sewa-direct-hardware', span: true },
  { id: 2, category: 'Electrical', title: 'Complete house rewiring project', seed: 'sewa-direct-circuit' },
  { id: 3, category: 'Vehicles', title: 'Interior detailing after car wash', seed: 'sewa-direct-detailing' },
  { id: 4, category: 'Home', title: 'Bathroom fitting — new fixtures', seed: 'sewa-direct-tiles' },
  { id: 5, category: 'Tech', title: 'Laptop repair bench', seed: 'sewa-direct-chips' },
  { id: 6, category: 'Beauty', title: 'Salon bridal makeover', seed: 'sewa-direct-salon' },
  { id: 7, category: 'Moving', title: 'Office relocation day-live', seed: 'sewa-direct-cartons' },
  { id: 8, category: 'Electrical', title: 'MCB panel & switch upgrade', seed: 'sewa-direct-panel' },
  { id: 9, category: 'Vehicles', title: 'On-site car wash at home', seed: 'sewa-direct-suds' },
  { id: 10, category: 'Home', title: 'Roof leak detection & repair', seed: 'sewa-direct-roof' },
  { id: 11, category: 'Tech', title: 'Wi-Fi & smart home setup', seed: 'sewa-direct-wifi' },
  { id: 12, category: 'Beauty', title: 'Home salon service', seed: 'sewa-direct-beauty' },
]

export const contactChannels = [
  { icon: '📞', title: 'Phone', value: '+977 1 555 0192 (Nepal) · +91 11 4444 0192 (India)' },
  { icon: '✉️', title: 'Email', value: 'hello@sewadirect.com' },
  { icon: '📍', title: 'HQ', value: 'Durbar Marg, Kathmandu · Connaught Place, New Delhi' },
  { icon: '🕒', title: 'Support hours', value: '24/7 — live chat and phone every day of the year' },
]

export const team = [
  { name: 'Mr. SKM', role: 'Founder & Super Admin', image: skmAnime, note: 'Runs the global control room — every country, service and market decision passes through him.' },
  { name: 'Prakash Karki', role: 'Country Admin — Nepal', image: 'https://i.pravatar.cc/150?img=53', note: 'Owns the Nepal market: KYC, pricing in NPR and on-ground provider growth.' },
  { name: 'Neha Kapoor', role: 'Country Admin — India', image: 'https://i.pravatar.cc/150?img=47', note: 'Owns the India market: INR settlements, UPI/Razorpay integrations and enterprise deals.' },
]

export const milestones = [
  { year: '2024', title: 'Sewa Direct founded in Kathmandu', text: 'Mr. SKM launches with 12 home-service categories and 480 providers in the Bagmati region.' },
  { year: '2025', title: 'India expansion', text: 'New Delhi and Mumbai go live with INR pricing, UPI payments and a dedicated country admin.' },
  { year: '2026', title: 'Enterprise & full market coverage', text: 'B2B contracts, package tiers (Bronze → Diamond), 19,000+ providers and two fully isolated markets.' },
]

export const galleryImage = (seed: string) => `https://picsum.photos/seed/${seed}/800/600`