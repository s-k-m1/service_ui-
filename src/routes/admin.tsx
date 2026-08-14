import type { RouteObject } from 'react-router-dom'
import { AppLayout } from '@/common/components/layout/AppLayout'
import { adminNavigation } from '@/admin/config/navigation'
import { Overview } from '@/admin/pages/Overview'
import { Settings } from '@/admin/pages/Settings'
import { MyPackage } from '@/admin/pages/MyPackage'
import {
  Audit,
  B2B,
  Bookings,
  Customers,
  Finance,
  HelpSupport,
  Kyc,
  Locations,
  Notifications,
  Providers,
  Reports,
  ServiceDashboard,
  Services,
  Tickets,
  Trust,
} from '@/admin/pages'
import { NotFound } from '@/superadmin/pages/NotFound'

export const adminRoutes: RouteObject[] = [
  {
    path: '/admin',
    element: <AppLayout sections={adminNavigation} />,
    children: [
      { index: true, element: <Overview /> },
      { path: 'bookings', element: <Bookings /> },
      { path: 'customers', element: <Customers /> },
      { path: 'providers', element: <Providers /> },
      { path: 'b2b', element: <B2B /> },
      { path: 'locations', element: <Locations /> },
      { path: 'services', element: <Services /> },
      { path: 'services/:slug', element: <ServiceDashboard /> },
      { path: 'mypackage', element: <MyPackage /> },
      { path: 'finance', element: <Finance /> },
      { path: 'trust', element: <Trust /> },
      { path: 'kyc', element: <Kyc /> },
      { path: 'tickets', element: <Tickets /> },
      { path: 'reports', element: <Reports /> },
      { path: 'notifications', element: <Notifications /> },
      { path: 'audit', element: <Audit /> },
      { path: 'help', element: <HelpSupport /> },
      { path: 'settings', element: <Settings /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]