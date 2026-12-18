import { ROLES, type Permission } from "@/types/auth-types"
import type { User } from "@/types/domain-types"

export function hasPermission(
	user: Pick<User,"role"> | null | undefined, 
	permission: Permission
	): boolean {
	if (!user){
		return false
	}

	return (ROLES[user.role] as readonly Permission[]).includes(permission)	
}

