import { beforeEach, expect, jest, test } from '@jest/globals'
import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { shareAsync } from 'expo-sharing'
import { http, HttpResponse } from 'msw'

import Panel from '@/app/(tabs)/panel'

import { serveDiplomaStatus } from '../../../test-utils/diploma'
import { servePaymentStatus } from '../../../test-utils/payments'
import { renderWithProviders } from '../../../test-utils/render'
import { API, server } from '../../../test-utils/server'

jest.mock(
	'expo-router',
	() =>
		jest.requireActual<typeof import('../../../test-utils/router')>(
			'../../../test-utils/router',
		).expoRouterMock,
)
jest.mock(
	'react-native-safe-area-context',
	() =>
		jest.requireActual<{ default: object }>(
			'react-native-safe-area-context/jest/mock',
		).default,
)
jest.mock('expo-sharing', () => ({
	shareAsync: jest.fn(() => Promise.resolve()),
}))

const share = jest.mocked(shareAsync)

beforeEach(() => {
	share.mockClear()
})

async function renderPanel(eligible: boolean, enabled = true) {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	server.use(
		servePaymentStatus(false),
		serveDiplomaStatus(eligible, enabled),
		http.get(`${API}/profile`, () =>
			HttpResponse.json({ data: { id: 1, name: 'Ana', email: 'a@a.test' } }),
		),
	)
	await renderWithProviders(<Panel />, { auth: true })
	expect(await screen.findByText('Mis entradas')).toBeTruthy()
}

// Time for the diploma status to arrive.
const settle = () => new Promise((resolve) => setTimeout(resolve, 50))

test('the diploma stays hidden until it is earned', async () => {
	await renderPanel(false)
	await settle()

	expect(screen.queryByText('Reclamar mi diploma')).toBeNull()
})

test('the diploma stays hidden while the zoo has it turned off', async () => {
	await renderPanel(true, false)
	await settle()

	expect(screen.queryByText('Reclamar mi diploma')).toBeNull()
})

test('an earned diploma downloads with the session and opens the share sheet', async () => {
	let authorization: string | null = null

	server.use(
		http.get(`${API}/diploma/download`, ({ request }) => {
			authorization = request.headers.get('Authorization')

			return new HttpResponse('%PDF-1.7', {
				headers: { 'Content-Type': 'application/pdf' },
			})
		}),
	)
	await renderPanel(true)

	await fireEvent.press(await screen.findByText('Reclamar mi diploma'))

	await waitFor(() => expect(share).toHaveBeenCalledTimes(1))
	expect(authorization).toBe('Bearer token-de-prueba')
	expect(share.mock.calls[0]?.[0]).toMatch(/diploma-zoologico\.pdf$/)
	expect(share.mock.calls[0]?.[1]).toMatchObject({
		mimeType: 'application/pdf',
	})
})

test('a refused download shows an error and nothing is shared', async () => {
	server.use(
		http.get(`${API}/diploma/download`, () =>
			HttpResponse.json(
				{ success: false, message: 'No', data: { reason: 'not_eligible' } },
				{ status: 403 },
			),
		),
	)
	await renderPanel(true)

	await fireEvent.press(await screen.findByText('Reclamar mi diploma'))

	expect(
		await screen.findByText(
			'No pudimos descargar tu diploma. Inténtalo de nuevo.',
		),
	).toBeTruthy()
	expect(share).not.toHaveBeenCalled()
})
