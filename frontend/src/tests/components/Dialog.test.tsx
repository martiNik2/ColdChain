import { describe, expect, it, vi } from "vitest";
import {userEvent} from '@testing-library/user-event'
import { render, screen } from "@testing-library/react";
import Dialog from "@/components/Dialog";





describe('Dialog component',() => {
	it('tests the functionality of isDialogOpen onClose and children props', async () => {
		const user = userEvent.setup()
		const onClose = vi.fn()
		const action = vi.fn()

		const { rerender } = render(
			<Dialog action={action} isDialogOpen={true} onClose={onClose}>
				Dialog text
			</Dialog>
		)

		expect(screen.getByText('Dialog text')).toBeInTheDocument()

		await user.click(screen.getByRole('button',{ name: 'Back'}))
		rerender(
			<Dialog action={action} isDialogOpen={false} onClose={onClose}>
				Dialog text
			</Dialog>
		)

		expect(onClose).toHaveBeenCalledOnce()
		expect(screen.queryByText('Dialog text')).not.toBeInTheDocument()
	})

	it('tests the functionality of action prop', async () => {
		const user = userEvent.setup()
		const onClose = vi.fn()
		const action = vi.fn()

		render(
			<Dialog action={action} isDialogOpen={true} onClose={onClose}>
				Dialog text
			</Dialog>
		)

		await user.click(screen.getByRole('button',{ name: 'Confirm'}))

		expect(action).toHaveBeenCalledOnce()
	})
})