import { describe, expect, it, vi } from "vitest";
import {userEvent} from '@testing-library/user-event'
import { render, screen } from "@testing-library/react";
import Button from "@/components/Button";


describe('button component',() => {
	it('verifies the functionality of onclick', async () => {
		const user = userEvent.setup()
		const onClick = vi.fn()
		
		render(<Button OnClick={onClick}>hello</Button>)
		const btn = screen.getByRole('button', { name: 'hello'})
		await user.click(btn)

		expect(onClick).toHaveBeenCalled()
	})

	it('verifies the functionality of disable', async()=>{
		const user = userEvent.setup()
		const onClick = vi.fn()

		render(<Button disabled={true} OnClick={onClick}>hello</Button>)
		const dButton = screen.getByRole('button', { name: 'hello'})
		await user.click(dButton)

		expect(onClick).not.toHaveBeenCalled()
	})

	it('verifies that the button allows children inside', async () => {
		render(
			<Button>
				<div>
					hello
				</div>
			</Button>
		)
	
		const helloDiv = screen.getByText('hello')
		expect(helloDiv).toBeInTheDocument()
	})
})