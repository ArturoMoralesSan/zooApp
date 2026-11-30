import { describe, expect, test } from '@jest/globals'
import { http, HttpResponse } from 'msw'

import { getPaymentStatus } from '@/services/payments'

import { API, server } from '../../test-utils/server'

describe('getPaymentStatus', () => {
	test('reads both switches from the server', async () => {
		server.use(
			http.get(`${API}/payments/status`, () =>
				HttpResponse.json({
					success: true,
					data: { tickets_enabled: true, donations_enabled: false },
				}),
			),
		)

		await expect(getPaymentStatus()).resolves.toEqual({
			tickets_enabled: true,
			donations_enabled: false,
		})
	})

	test('anything but true counts as off', async () => {
		server.use(
			http.get(`${API}/payments/status`, () =>
				HttpResponse.json({ success: true, data: { tickets_enabled: 1 } }),
			),
		)

		await expect(getPaymentStatus()).resolves.toEqual({
			tickets_enabled: false,
			donations_enabled: false,
		})
	})
})
