import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/common/components/ui/Button'
import { Card, CardBody } from '@/common/components/ui/Card'
import { SUPERADMIN_BASE } from '@/superadmin/config/paths'

export function NotFound() {
  const navigate = useNavigate()
  const location = useLocation()
  const inAdmin = location.pathname.startsWith('/admin')
  return (
    <div className="flex h-full items-center justify-center">
      <Card>
        <CardBody className="flex flex-col items-center gap-3 py-10 text-center">
          <span className="text-5xl font-bold text-primary-600">404</span>
          <h1 className="text-lg font-semibold text-ink">Page not found</h1>
          <p className="max-w-xs text-sm text-muted">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <Button onClick={() => navigate(inAdmin ? '/admin' : SUPERADMIN_BASE)}>
            Back to dashboard
          </Button>
        </CardBody>
      </Card>
    </div>
  )
}