export const API_URL = import.meta.env.VITE_API_URL
	?? (import.meta.env.DEV ? 'http://localhost/api' : 'placeholder for later')