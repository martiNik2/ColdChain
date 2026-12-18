import { hasPermission } from "@/utils/auth-utils";
import { describe, expect, it } from "vitest";


describe('auth utility functions', () => {
	it('tests if an admin can update loggers', () => {
		const canUpdate = hasPermission({ role: 'admin'}, "update:loggers")
		expect(canUpdate).toBe(false)
	}),

	it('tests if a receiver can create loggers', () => {
		const canCreate = hasPermission({ role: 'receiver'}, "create:loggers")
		expect(canCreate).toBe(false)
	}),

	it('tests if a quality officer can update shipments', () => {
		const canUpdate = hasPermission({ role: 'quality_officer'}, "update:shipments")
		expect(canUpdate).toBe(true)
	}),
	
	it('tests if a dispatcher can view audit logs', () => {
		const canView = hasPermission({ role: 'dispatcher'}, "view:audit_entries")
		expect(canView).toBe(false)
	}),
	
	it('tests if a dispatcher can create shipments', () => {
		const canCreate = hasPermission({ role: 'dispatcher'}, "create:shipments")
		expect(canCreate).toBe(true)
	})
})