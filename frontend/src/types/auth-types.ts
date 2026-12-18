
type Role = keyof typeof ROLES
export type Permission = (typeof ROLES)[Role][number]

export type ProfileInfo = {
	name: string
	email: string
	site: string
	mainRole: string
}

export const ROLES = {
	admin: [
		"view:shipments",
		"view:audit_entries",
		"view:readings",
		"view:loggers",
		"view:users"
	],
	quality_officer: [
		"create:loggers",
		"update:loggers",
		"view:loggers",
		"view:shipments",
		"update:shipments",
		"view:readings",
	],
	receiver: [
		"view:shipments",
		"update:shipments",
		"view:readings"
	],
	dispatcher: [
		"create:shipments",
		"view:shipments",
		"update:shipments",
		"view:readings",
		"view:loggers",
	]
} as const
