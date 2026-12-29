import { forwardRef, type ReactNode } from "react";

interface DialogProps {
	children: ReactNode
	toggleDialog: () => void
}

const Dialog = forwardRef<HTMLDialogElement, DialogProps>(({ children, toggleDialog }, ref) => {
	const backdropExit = (e:React.MouseEvent<HTMLDialogElement, MouseEvent>) => {
		if(e.target === e.currentTarget)
			toggleDialog()
	}

	return (
		<dialog
			ref={ref}
			onClick={backdropExit}
			className="w-3/4 px-2 pt-2 pb-6 m-auto rounded-xl border-2 border-active/40 md:max-w-lg"		
		>
			{children}
		</dialog>
	)
})

export default Dialog