import { ROLES, type Permission } from "@/types/auth-types"
import type { User } from "@/types/domain-types"

export function hasPermission(
	user: Pick<User, "role"> | null | undefined,
	permission: Permission,
): boolean {
	if (!user?.role) {
		return false
	}

	const rolePermissions = ROLES[user.role as keyof typeof ROLES] as
		| readonly Permission[]
		| undefined

	return Array.isArray(rolePermissions) ? rolePermissions.includes(permission) : false
}