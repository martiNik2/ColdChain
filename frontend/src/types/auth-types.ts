
type Role = keyof typeof ROLES
export type Permission = (typeof ROLES)[Role][number]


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
		"view:alerts"
	],
	receiver: [
		"view:shipments",
		"update:shipments",
		"view:readings",
		"view:alerts"
	],
	dispatcher: [
		"create:shipments",
		"view:shipments",
		"update:shipments",
		"view:readings",
		"view:loggers",
		"view:alerts"
	]
} as const
