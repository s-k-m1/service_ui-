import type { RouteObject } from 'react-router-dom'
import { ProviderLayout } from '@/provider/components/layout/ProviderLayout'
import { Home } from '@/provider/pages/Home'
import { Services } from '@/provider/pages/Services'
import { Bookings } from '@/provider/pages/Bookings'
import { Earnings } from '@/provider/pages/Earnings'
import { Kyc } from '@/provider/pages/Kyc'
import { Profile } from '@/provider/pages/Profile'
import { Plans } from '@/provider/pages/Plans'

export const providerRoutes: RouteObject[] = [
  {
    path: '/provider',
    element: <ProviderLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'services', element: <Services /> },
      { path: 'bookings', element: <Bookings /> },
      { path: 'earnings', element: <Earnings /> },
      { path: 'plans', element: <Plans /> },
      { path: 'kyc', element: <Kyc /> },
      { path: 'profile', element: <Profile /> },
      { path: '*', element: <Home /> },
    ],
  },
]