import type { Workspace } from '@/common/context/ScopeContext'
import type { PlanTier } from '@/common/types'
import skmAnime from '@/assets/skm-boy.jpg'

export interface Profile {
  name: string
  role: string
  email: string
  phone: string
  image: string
  flag: string
  country: string
  countryCode: 'global' | 'np' | 'in'
  title: string
  badge: string
  status: string
  lastActive: string
  packageName?: PlanTier
}

export const profiles: Record<Workspace, Profile> = {
  global: {
    name: 'Mr. SKM',
    role: 'Super Admin',
    email: 'skm@sewadirect.app',
    phone: 'Global HQ',
    image: skmAnime,
    flag: '🌐',
    country: 'Global',
    countryCode: 'global',
    title: 'Command Center',
    badge: 'Super Admin · Entire platform',
    status: 'active',
    lastActive: 'Online now',
  },
  np: {
    name: 'Prakash Karki',
    role: 'Country Admin — Nepal',
    email: 'prakash@sewadirect.app',
    phone: '+977 98xxx 44556',
    image: 'https://i.pravatar.cc/150?img=53',
    flag: '🇳🇵',
    country: 'Nepal',
    countryCode: 'np',
    title: 'Nepal Console',
    badge: 'Country Admin · नेपाल',
    status: 'active',
    lastActive: 'Online now',
    packageName: 'Golden',
  },
  in: {
    name: 'Neha Kapoor',
    role: 'Country Admin — India',
    email: 'neha@sewadirect.app',
    phone: '+91 98xxx 77889',
    image: 'https://i.pravatar.cc/150?img=47',
    flag: '🇮🇳',
    country: 'India',
    countryCode: 'in',
    title: 'India Console',
    badge: 'Country Admin · भारत',
    status: 'active',
    lastActive: 'Online now',
    packageName: 'Platinum',
  },
}

export function avatarUrl(name: string): string {
  return `https://i.pravatar.cc/150?u=${encodeURIComponent(name.replace(/\s+/g, '').toLowerCase())}`
}