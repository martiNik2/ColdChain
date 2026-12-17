import { Menu } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import Button from './Button'
import { useAuth, type AuthContextProps } from 'react-oidc-context'
import { useProfileInfo } from '../hooks/useProfileInfo'


export default function Navbar() {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false)
	const navigate = useNavigate()
	const auth = useAuth()
	const { name, mainRole, accessablePages: links } = useProfileInfo()
	
	return (
		<>
			<div className="w-full h-20 bg-primary-tint flex border-b-2 border-b-slate-300 flex-row justify-between p-4 items-center">
				<img src="/ColdChainLogo.svg" className="w-12 h-12 hover:cursor-pointer" onClick={() => navigate("/")} />
				<div className="hidden md:flex md:gap-8">
					{links?.map((link)=> 
						<div
							key={link}
							className="capitalize text-xl bg-blue-100 p-2 rounded-xl hover:cursor-pointer hover:bg-blue-200 active:bg-blue-300"
							onClick={(event) => {
								navigate(`/${link.toLowerCase()}`)
								event.stopPropagation()
							}}
						>{link}</div>
					)}
				</div>
				<div className="hidden md:flex gap-4">
					{auth.isAuthenticated ?
					(
						<>
							<div className="flex flex-col items-center">
								<div className="capitalize">{name}</div>
								<div className="capitalize">{mainRole.replace('_',' ')}</div>
							</div>
							<Button OnClick={() => auth.signoutRedirect()}>
								Sign out
							</Button>
						</>
					)
					: (
						<Button OnClick={() => auth.signinRedirect()}>
							Sign in
						</Button>
					)}
				</div>
				<button
					className="md:hidden"
					onClick={() => {
						setIsSidebarOpen(true)
					}}>
					<Menu size={40} />
				</button>
			</div>
			{isSidebarOpen && <Sidebar
				SetIsSidebarOpen={() => setIsSidebarOpen(false)}
				Auth={auth}
			/>}
		</>
	)
}

interface SidebarProps {
	SetIsSidebarOpen: (state: boolean) => void
	Auth: AuthContextProps
}

function Sidebar({ SetIsSidebarOpen, Auth }: SidebarProps) {
	const navigate = useNavigate()
	const { name, mainRole, accessablePages: links } = useProfileInfo()

	return (
		<div onClick={() => SetIsSidebarOpen(false)} className="fixed inset-0 z-50 bg-gray-600/50 md:hidden">
			<div onClick={(e) => e.stopPropagation()} className="flex flex-col fixed inset-y-0 right-0 w-64 h-screen bg-blue-200 z-51">
				<div className="flex flex-row items-center justify-between p-4">
					{Auth.isAuthenticated
						? <Button OnClick={() => Auth.signoutRedirect()}>
							Sign out
						</Button>
						: <Button OnClick={() => Auth.signinRedirect()}>
							Sign in
						</Button>
					}
					<button onClick={() => SetIsSidebarOpen(false)}>
						<Menu size={40} />
					</button>
				</div>
				<div className="flex flex-col p-2 gap-1 text-lg">
					<span className="capitalize">{Auth.isAuthenticated && name}</span>
					<span className="capitalize">{Auth.isAuthenticated && mainRole.replace('_',' ')}</span>
				</div>
				<ul className="pt-4">
					{links?.map((page) => (
						<li
							key={page}
							className="text-2xl text-center capitalize py-4 border-b-2 border-b-gray-800"
							onClick={(event) => {
								navigate(`/${page.toLowerCase()}`)
								event.stopPropagation()
								SetIsSidebarOpen(false)
							}}
						>{page}</li>
					))}
				</ul>
			</div>
		</div>
	)
}