import { http, HttpResponse } from 'msw'

import { API } from './server'

// GET /payments/status with buying and donating both on or both off.
export const servePaymentStatus = (enabled: boolean) =>
	http.get(`${API}/payments/status`, () =>
		HttpResponse.json({
			success: true,
			data: { tickets_enabled: enabled, donations_enabled: enabled },
		}),
	)
