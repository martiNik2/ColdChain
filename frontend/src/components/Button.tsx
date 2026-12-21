import { twMerge } from "tailwind-merge"

interface ButtonProps {
	OnClick?: () => void
	children: React.ReactNode
	className?: string
	type?: "submit" | "button" | "reset" | undefined
	disabled?: boolean
}

export default function Button({ OnClick, disabled = false, children, className, type = "button" }: ButtonProps) {
	return (
		<button
			type={type}
			disabled={disabled}
			className={
				twMerge("h-12 bg-primary text-lg text-slate-100 rounded-md px-4 active:bg-active hover:bg-hover hover:cursor-pointer"
					, className)}
			onClick={OnClick}
		>
			{children}
		</button>
	)
}