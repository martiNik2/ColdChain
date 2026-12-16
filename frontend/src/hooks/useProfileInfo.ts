import { useAuth } from "react-oidc-context"
import type { ProfileInfo } from "../types/auth-types"

const SYSTEM_ROLES = [
	"default-roles-coldchain",
	"offline_access",
	"uma_authorization"
]

export const useProfileInfo = () => {
	const auth = useAuth()

	const roles = (auth.user?.profile?.realm_access as { roles?: string[] } | undefined)?.roles ?? []
	const mainRole = roles.find((r) => !SYSTEM_ROLES.includes(r)) as string

	const name = auth.user?.profile?.name as string
	const email = auth.user?.profile?.email as string
	const site = auth.user?.profile?.site as string

	return { name, email, site, mainRole } as ProfileInfo
}