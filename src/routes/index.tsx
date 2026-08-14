import { useRoutes, Navigate } from 'react-router-dom'
import { superAdminRoutes } from './superadmin'
import { adminRoutes } from './admin'
import { userRoutes } from './user'
import { providerRoutes } from './provider'
import { PublicLayout } from '@/web/components/PublicLayout'
import { Home } from '@/web/pages/Home'
import { About } from '@/web/pages/About'
import { Services } from '@/web/pages/Services'
import { Gallery } from '@/web/pages/Gallery'
import { Contact } from '@/web/pages/Contact'
import { Login } from '@/web/pages/Login'
import { Register } from '@/web/pages/Register'
import { ForgotPassword } from '@/web/pages/ForgotPassword'

export const appRoutes = [
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', element: <About /> },
      { path: 'services', element: <Services /> },
      { path: 'gallery', element: <Gallery /> },
      { path: 'contact', element: <Contact /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { path: 'forgot-password', element: <ForgotPassword /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
  ...superAdminRoutes,
  ...adminRoutes,
  ...userRoutes,
  ...providerRoutes,
]

export function AppRoutes() {
  return useRoutes(appRoutes)
}