import Alert from "@/components/Alert";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";




describe('Alert component', () => {
	beforeEach(()=>{
		vi.useFakeTimers()
	})

	afterEach(()=>{
		vi.useRealTimers()
	})

	it('verifies the functionality of the component and its props', () =>{
		render(<Alert 
		key={Date.now()}
		message="From the moon to the world"
		title="hello!"
		variant="info"
		/>)

		expect(screen.getByText('From the moon to the world')).toBeInTheDocument()
		expect(screen.getByText('hello!')).toBeInTheDocument()
	})
})