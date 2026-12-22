import { useProfileInfo } from "@/hooks/useProfileInfo";
import { renderHook } from "@testing-library/react";
import { useAuth, type AuthContextProps } from "react-oidc-context";
import { beforeEach, describe, expect, it, vi } from "vitest";


vi.mock("react-oidc-context", ()=>({
	useAuth: vi.fn()
}))

const mockUseAuth = vi.mocked(useAuth)

describe('useProfileInfo', ()=> {
	beforeEach(()=>{
		mockUseAuth.mockReset()
	})

	it('returns undefined when unauthenticated', ()=>{
		vi.mocked(useAuth).mockReturnValue({
			isAuthenticated: false,
			isLoading: false,
		} as AuthContextProps)

		const { result } = renderHook(()=> useProfileInfo())
	
		expect(result.current).toEqual({
			name: undefined,
			email: undefined,
			site: undefined,
			mainRole: undefined,
		})
	})

	it('returns the correct information when defined', ()=>{
		vi.mocked(useAuth).mockReturnValue({
			user:{
				profile:{
					email: 'anas@g.bo',
					name: 'anas',
					site: 'pharmacy-2',
					realm_access: {
						roles: [
						"default-roles-coldchain",
						"offline_access",
						"uma_authorization",
						"admin"
					]}
				} as unknown
			},
			isAuthenticated: true,
			isLoading: false,
		} as AuthContextProps)

		const { result } = renderHook(()=> useProfileInfo())
	
		expect(result.current).containSubset({
			name: 'anas',
			email: 'anas@g.bo',
			site: 'pharmacy-2',
			mainRole: 'admin',
		})
	})
})