import type { RouteObject } from 'react-router-dom'
import { AppLayout } from '@/common/components/layout/AppLayout'
import { navigation } from '@/superadmin/config/navigation'
import { SUPERADMIN_BASE } from '@/superadmin/config/paths'
import { Overview } from '@/superadmin/pages/Overview'
import { SuperAdmin } from '@/superadmin/pages/SuperAdmin'
import { Bookings } from '@/superadmin/pages/Bookings'
import { Customers } from '@/superadmin/pages/Customers'
import { Providers } from '@/superadmin/pages/Providers'
import { B2B } from '@/superadmin/pages/B2B'
import { Locations } from '@/superadmin/pages/Locations'
import { Countries } from '@/superadmin/pages/Countries'
import { CountryDashboard } from '@/superadmin/pages/CountryDashboard'
import { Services } from '@/superadmin/pages/Services'
import { ServiceDashboard } from '@/superadmin/pages/ServiceDashboard'
import { Packages } from '@/superadmin/pages/Packages'
import { PackageDashboard } from '@/superadmin/pages/PackageDashboard'
import { Finance } from '@/superadmin/pages/Finance'
import { Trust } from '@/superadmin/pages/Trust'
import { Kyc } from '@/superadmin/pages/Kyc'
import { Tickets } from '@/superadmin/pages/Tickets'
import { Reports } from '@/superadmin/pages/Reports'
import { Admins } from '@/superadmin/pages/Admins'
import { Audit } from '@/superadmin/pages/Audit'
import { Notifications } from '@/superadmin/pages/Notifications'
import { Settings } from '@/superadmin/pages/Settings'
import { HelpSupport } from '@/superadmin/pages/HelpSupport'
import { Register } from '@/superadmin/pages/Register'
import { NotFound } from '@/superadmin/pages/NotFound'

export const superAdminRoutes: RouteObject[] = [
  {
    path: SUPERADMIN_BASE,
    element: <AppLayout sections={navigation} />,
    children: [
      { index: true, element: <Overview /> },
      { path: 'superadmin', element: <SuperAdmin /> },
      { path: 'register', element: <Register /> },
      { path: 'bookings', element: <Bookings /> },
      { path: 'customers', element: <Customers /> },
      { path: 'providers', element: <Providers /> },
      { path: 'b2b', element: <B2B /> },
      { path: 'locations', element: <Locations /> },
      { path: 'countries', element: <Countries /> },
      { path: 'countries/:code', element: <CountryDashboard /> },
      { path: 'countries/:code/services/:slug', element: <ServiceDashboard /> },
      { path: 'services', element: <Services /> },
      { path: 'services/:slug', element: <ServiceDashboard /> },
      { path: 'packages', element: <Packages /> },
      { path: 'packages/:tier', element: <PackageDashboard /> },
      { path: 'finance', element: <Finance /> },
      { path: 'trust', element: <Trust /> },
      { path: 'kyc', element: <Kyc /> },
      { path: 'tickets', element: <Tickets /> },
      { path: 'reports', element: <Reports /> },
      { path: 'admins', element: <Admins /> },
      { path: 'audit', element: <Audit /> },
      { path: 'notifications', element: <Notifications /> },
      { path: 'help', element: <HelpSupport /> },
      { path: 'settings', element: <Settings /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]