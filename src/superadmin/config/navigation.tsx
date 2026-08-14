import type { NavSection } from '@/common/types'
import { href } from '@/superadmin/config/paths'
import {
  AdminIcon,
  AuditIcon,
  B2BIcon,
  BellIcon,
  BookingIcon,
  CrownIcon,
  CustomerIcon,
  FinanceIcon,
  GlobeIcon,
  HelpIcon,
  KycIcon,
  LocationIcon,
  OverviewIcon,
  PlanIcon,
  ProviderIcon,
  ReportIcon,
  ServiceIcon,
  SettingsIcon,
  ShieldIcon,
  TicketIcon,
} from '@/common/components/icons'

export const navigation: NavSection[] = [
  {
    title: 'Main',
    items: [{ label: 'Overview', to: href('/'), icon: <OverviewIcon />, end: true }],
  },
  {
    title: 'Marketplace',
    items: [
      { label: 'Bookings', to: href('/bookings'), icon: <BookingIcon /> },
      { label: 'Customers', to: href('/customers'), icon: <CustomerIcon /> },
      { label: 'Providers', to: href('/providers'), icon: <ProviderIcon /> },
      { label: 'B2B & Enterprise', to: href('/b2b'), icon: <B2BIcon /> },
    ],
  },
  {
    title: 'Super Admin',
    items: [
      { label: 'Command Center', to: href('/superadmin'), icon: <CrownIcon /> },
      { label: 'Countries', to: href('/countries'), icon: <GlobeIcon /> },
      { label: 'Packages & Tiers', to: href('/packages'), icon: <PlanIcon /> },
      { label: 'New Registration', to: href('/register'), icon: <ServiceIcon /> },
    ],
  },
  {
    title: 'Platform',
    items: [
      { label: 'Locations', to: href('/locations'), icon: <LocationIcon /> },
      { label: 'Services', to: href('/services'), icon: <ServiceIcon /> },
      { label: 'Finance', to: href('/finance'), icon: <FinanceIcon /> },
    ],
  },
  {
    title: 'Trust & Operations',
    items: [
      { label: 'Trust & Safety', to: href('/trust'), icon: <ShieldIcon /> },
      { label: 'KYC Reviews', to: href('/kyc'), icon: <KycIcon /> },
      { label: 'Support Tickets', to: href('/tickets'), icon: <TicketIcon /> },
    ],
  },
  {
    title: 'Analytics',
    items: [{ label: 'Reports', to: href('/reports'), icon: <ReportIcon /> }],
  },
  {
    title: 'Administration',
    items: [
      { label: 'Admins & Roles', to: href('/admins'), icon: <AdminIcon /> },
      { label: 'Audit Log', to: href('/audit'), icon: <AuditIcon /> },
      { label: 'Notifications', to: href('/notifications'), icon: <BellIcon /> },
      { label: 'Help & Support', to: href('/help'), icon: <HelpIcon /> },
      { label: 'Settings', to: href('/settings'), icon: <SettingsIcon /> },
    ],
  },
]