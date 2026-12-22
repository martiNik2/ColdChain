import LoggerCard from "@/components/LoggerCard";
import type { Logger, Role } from "@/types/domain-types";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";


const mockUseProfileInfo = vi.fn()

vi.mock('@/hooks/useProfileInfo', () => ({
	useProfileInfo: () => mockUseProfileInfo()
}))

describe('LoggerCard component', () => {
	beforeEach(()=>{
		vi.resetAllMocks()
	})

	it('checks the functionality of logger card', async () =>{
		mockUseProfileInfo.mockReturnValue({
			mainRole: 'quality_officer' as Role
		})

		const user = userEvent.setup()
		const logger = {
			id:'adfs',
			active_on_shipment: false,
			calibration_date: '2026-11-11'
		} as Logger
		const openDialog = vi.fn()
		const setId = vi.fn()

		render(<LoggerCard
			logger={logger}
			openDialog={openDialog}
			setId={setId}
		/>)

		expect(screen.getByText('2026-11-11')).toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: 'Recalibrate' }))

		expect(setId).toHaveBeenCalledOnce()
		expect(openDialog).toHaveBeenCalledOnce()
	})

	it('checks the permission on the recalibrate button', () =>{
		mockUseProfileInfo.mockReturnValue({
			mainRole: 'dispatcher' as Role
		})

		const logger = {
			id:'adfs',
			active_on_shipment: false,
			calibration_date: '2026-11-11'
		} as Logger

		const openDialog = vi.fn()
		const setId = vi.fn()

		render(<LoggerCard
			logger={logger}
			openDialog={openDialog}
			setId={setId}
		/>)

		const button = screen.queryByRole('button', { name: 'Recalibrate' })
		expect(button).not.toBeInTheDocument()
	})
})

