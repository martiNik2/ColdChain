import { useAuth } from "react-oidc-context"
import type { Role } from "../types/domain-types"

const SYSTEM_ROLES = [
	"default-roles-coldchain",
	"offline_access",
	"uma_authorization"
]

const ROLE_PAGES = {
	"dispatcher" : ['loggers', 'shipments','alerts'],
	"receiver": ['shipments','alerts'],
	"quality_officer": ['shipments', 'loggers', 'alerts'],
	"admin": ['loggers', 'shipments', 'dashboard']
} as Record<Role, string[]>

export type ProfileInfo = {
	name: string
	email: string
	site: string
	mainRole: Role
	accessablePages: string[]
}

export const useProfileInfo = () => {
	const auth = useAuth()

	const roles = (auth.user?.profile?.realm_access as { roles?: string[] } | undefined)?.roles ?? []
	const rawMainRole = roles.find((r) => !SYSTEM_ROLES.includes(r))?.toLowerCase()
	const mainRole = rawMainRole?.replace(' ','_').toLowerCase() as Role

	const name = auth.user?.profile?.name as string
	const email = auth.user?.profile?.email as string
	const site = auth.user?.profile?.site as string

	const accessablePages = ROLE_PAGES[mainRole]

	return { name, email, site, mainRole, accessablePages } as ProfileInfo
}