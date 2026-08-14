import type { PackageAdmin, PlanTier } from '@/common/types'
import type { AdminUser } from '@/common/types/people'
import { admins } from './people'

const ADMINS_EXTRAS_KEY = 'sewa-direct:admins-extras'
const ADMINS_DELETED_KEY = 'sewa-direct:admins-deleted'
const PACKAGE_ADMINS_EXTRAS_KEY = 'sewa-direct:package-admins-extras'

export const SUPER_ADMIN_ID = 'a-001'
export const SUPER_ADMIN_ROLE = 'Super Admin'

function safeParse<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function createdAdmins(): AdminUser[] {
  return safeParse<AdminUser[]>(ADMINS_EXTRAS_KEY, [])
}

function deletedIds(): string[] {
  return safeParse<string[]>(ADMINS_DELETED_KEY, [])
}

export function allAdmins(): AdminUser[] {
  const deleted = new Set(deletedIds())
  return [...admins.filter((admin) => !deleted.has(admin.id)), ...createdAdmins()]
}

export function isSuperAdmin(admin: AdminUser): boolean {
  return admin.id === SUPER_ADMIN_ID || admin.role === SUPER_ADMIN_ROLE
}

export interface AdminDraft {
  name: string
  email: string
  role: string
  scope: string
  countryCode?: 'np' | 'in'
  stateCode?: string
  packageName?: PlanTier
  status: AdminUser['status']
}

function mirrorToPackageAdmins(admin: AdminUser) {
  if (!admin.packageName) return
  const entry: PackageAdmin = {
    id: `ra-${admin.id}`,
    name: admin.name,
    email: admin.email,
    package: admin.packageName,
    place: admin.scope,
    permissions: ['Members', 'Bookings', 'Finance'],
    status: admin.status === 'suspended' ? 'suspended' : 'active',
    lastActive: 'Never',
  }
  const extras = safeParse<PackageAdmin[]>(PACKAGE_ADMINS_EXTRAS_KEY, [])
  localStorage.setItem(
    PACKAGE_ADMINS_EXTRAS_KEY,
    JSON.stringify([...extras.filter((item) => item.id !== entry.id), entry]),
  )
}

export function createAdmin(draft: AdminDraft): AdminUser | null {
  if (draft.role === SUPER_ADMIN_ROLE) return null
  const admin: AdminUser = {
    id: `a-${Date.now()}`,
    name: draft.name.trim(),
    email: draft.email.trim(),
    role: draft.role,
    scope: draft.scope,
    status: draft.status,
    twoFa: false,
    lastLogin: 'Never',
    countryCode: draft.countryCode,
    stateCode: draft.stateCode,
    packageName: draft.packageName,
  }
  const extras = createdAdmins()
  localStorage.setItem(ADMINS_EXTRAS_KEY, JSON.stringify([...extras, admin]))
  mirrorToPackageAdmins(admin)
  return admin
}

export function saveAdminRow(admin: AdminUser) {
  const extras = createdAdmins()
  localStorage.setItem(ADMINS_EXTRAS_KEY, JSON.stringify([...extras.filter((item) => item.id !== admin.id), admin]))
  mirrorToPackageAdmins(admin)
}

export function deleteAdminRow(id: string) {
  const deleted = deletedIds()
  if (!deleted.includes(id)) {
    localStorage.setItem(ADMINS_DELETED_KEY, JSON.stringify([...deleted, id]))
  }
  localStorage.setItem(ADMINS_EXTRAS_KEY, JSON.stringify(createdAdmins().filter((item) => item.id !== id)))
}

export function bulkCreateInvites(role: string, countryName: string, count: number, packageName?: PlanTier): AdminUser[] {
  const country = countryName === 'Nepal' ? 'np' : 'in'
  const created: AdminUser[] = []
  for (let index = 0; index < count; index += 1) {
    const admin = createAdmin({
      name: `${role.split(' ')[0]} Invite ${index + 1}`,
      email: `invite${Date.now()}-${index}@sewadirect.app`,
      role,
      scope: countryName,
      countryCode: country,
      packageName,
      status: 'invited',
    })
    if (admin) created.push(admin)
  }
  return created
}