import Navbar from "@/components/Navbar";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockUseAuth = vi.fn()
const mockUseNavigate = vi.fn()
const mockUseProfileInfo = vi.fn()

vi.mock('react-oidc-context',() => ({
	useAuth: () => mockUseAuth()
}))

vi.mock('@/hooks/useProfileInfo',() => ({
	useProfileInfo: () => mockUseProfileInfo()
}))

vi.mock('react-router',() => ({
	useNavigate: () => mockUseNavigate()
}))

describe('Navbar and sidebar', () => {
	beforeEach(()=>{
		vi.resetAllMocks()
	})

	it('tests the functionality of non-signed in users', () =>{
		const auth = {
			isAuthenticated: false
		}
		mockUseAuth.mockReturnValue(auth)
		mockUseProfileInfo.mockReturnValue({
			name: undefined,
			mainRole: undefined,
			accessablePages: undefined
		})

		render(
			<Navbar/>
		)

		const signIn = screen.getByRole('button', { name: /sign in/i})

		expect(signIn).toBeInTheDocument()
	})

	it('tests the functionality of a signed in receiver', () =>{
		const auth = {
			isAuthenticated: true,
			signInRedirect: vi.fn(),
			signOutRedirect: vi.fn(),
		}

		mockUseAuth.mockReturnValue(auth)
		mockUseProfileInfo.mockReturnValue({
			name: 'anas',
			mainRole: 'receiver',
			accessablePages: ['shipments']
		})

		render(
			<Navbar/>
		)

		const signOut = screen.getByRole('button', { name: /sign out/i})

		expect(signOut).toBeInTheDocument()
		expect(screen.getByText(/Shipments/i)).toBeInTheDocument()
	})
})