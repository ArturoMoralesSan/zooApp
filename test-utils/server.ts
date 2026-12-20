import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

// EXPO_PUBLIC_API_URL from jest/env.js + the '/api' that api.ts appends.
export const API = 'http://api.test/api'

// Every test registers its own handlers with server.use(); an unhandled
// request fails the test (jest/setup.ts). The only defaults: the server has
// Google set up, so login and sign-up show "Continuar con Google", and the
// account isn't staff, so Panel hides the ticket scanner.
export const server = setupServer(
	http.get(`${API}/auth/providers`, () =>
		HttpResponse.json({ success: true, data: { google: true, apple: false } }),
	),
	http.get(`${API}/tickets/scanner`, () =>
		HttpResponse.json({
			success: true,
			data: { can_validate: false },
		}),
	),
)
