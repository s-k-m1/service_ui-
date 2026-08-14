import type { NavSection } from '@/common/types'
import {
  AuditIcon,
  B2BIcon,
  BellIcon,
  BookingIcon,
  CustomerIcon,
  FinanceIcon,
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

export const adminNavigation: NavSection[] = [
  {
    title: 'Main',
    items: [{ label: 'Overview', to: '/admin', icon: <OverviewIcon />, end: true }],
  },
  {
    title: 'Marketplace',
    items: [
      { label: 'Bookings', to: '/admin/bookings', icon: <BookingIcon /> },
      { label: 'Customers', to: '/admin/customers', icon: <CustomerIcon /> },
      { label: 'Providers', to: '/admin/providers', icon: <ProviderIcon /> },
      { label: 'B2B & Enterprise', to: '/admin/b2b', icon: <B2BIcon /> },
    ],
  },
  {
    title: 'Platform',
    items: [
      { label: 'Locations', to: '/admin/locations', icon: <LocationIcon /> },
      { label: 'Services', to: '/admin/services', icon: <ServiceIcon /> },
      { label: 'My Package', to: '/admin/mypackage', icon: <PlanIcon /> },
      { label: 'Finance', to: '/admin/finance', icon: <FinanceIcon /> },
    ],
  },
  {
    title: 'Trust & Operations',
    items: [
      { label: 'Trust & Safety', to: '/admin/trust', icon: <ShieldIcon /> },
      { label: 'KYC Reviews', to: '/admin/kyc', icon: <KycIcon /> },
      { label: 'Support Tickets', to: '/admin/tickets', icon: <TicketIcon /> },
    ],
  },
  {
    title: 'Analytics',
    items: [{ label: 'Reports', to: '/admin/reports', icon: <ReportIcon /> }],
  },
  {
    title: 'Administration',
    items: [
      { label: 'Notifications', to: '/admin/notifications', icon: <BellIcon /> },
      { label: 'Audit Log', to: '/admin/audit', icon: <AuditIcon /> },
      { label: 'Help & Support', to: '/admin/help', icon: <HelpIcon /> },
      { label: 'Settings', to: '/admin/settings', icon: <SettingsIcon /> },
    ],
  },
]