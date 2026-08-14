import type { RouteObject } from 'react-router-dom'
import { UserLayout } from '@/user/components/layout/UserLayout'
import { Home } from '@/user/pages/Home'
import { Services } from '@/user/pages/Services'
import { Providers } from '@/user/pages/Providers'
import { MyBookings } from '@/user/pages/MyBookings'
import { Kyc } from '@/user/pages/Kyc'
import { Notifications } from '@/user/pages/Notifications'
import { Help } from '@/user/pages/Help'
import { Settings } from '@/user/pages/Settings'
import { Profile } from '@/user/pages/Profile'
import { Rewards } from '@/user/pages/Rewards'
import { Plans } from '@/user/pages/Plans'

export const userRoutes: RouteObject[] = [
  {
    path: '/user',
    element: <UserLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'services', element: <Services /> },
      { path: 'providers', element: <Providers /> },
      { path: 'bookings', element: <MyBookings /> },
      { path: 'kyc', element: <Kyc /> },
      { path: 'notifications', element: <Notifications /> },
      { path: 'help', element: <Help /> },
      { path: 'rewards', element: <Rewards /> },
      { path: 'plans', element: <Plans /> },
      { path: 'profile', element: <Profile /> },
      { path: 'settings', element: <Settings /> },
      { path: '*', element: <Home /> },
    ],
  },
]