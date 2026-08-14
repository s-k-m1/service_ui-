export const SUPERADMIN_BASE = '/superadmin06xnp'

export const href = (path: string) =>
  path.startsWith(SUPERADMIN_BASE) ? path : `${SUPERADMIN_BASE}${path}`

export const consoleHref = (path: string, inAdmin: boolean) =>
  inAdmin ? (path.startsWith('/admin') ? path : `/admin${path}`) : href(path)
