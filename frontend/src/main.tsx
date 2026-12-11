import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { BrowserRouter } from 'react-router'
import { AuthProvider } from 'react-oidc-context'
import { oidcConfig } from './auth/auth-config.ts'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  	<StrictMode>
		<QueryClientProvider client={queryClient}>
			<AuthProvider 
			{...oidcConfig}
			onSigninCallback={
				()=>window.history.replaceState({}, document.title, window.location.pathname)
			}
			>
				<BrowserRouter>
    				<App />
				</BrowserRouter>
			</AuthProvider>
		</QueryClientProvider>
  	</StrictMode>
)
