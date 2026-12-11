import { expect, jest, test } from '@jest/globals'
import { screen, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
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

async function renderPanel(donationsEnabled: boolean) {
	let answered = false

	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	server.use(
		servePaymentStatus(donationsEnabled),
		serveDiplomaStatus(false),
		http.get(`${API}/profile`, () => {
			answered = true

			return HttpResponse.json({
				data: { id: 1, name: 'Ana', email: 'a@a.test' },
			})
		}),
	)
	await renderWithProviders(<Panel />, { auth: true })
	expect(await screen.findByText('Mis entradas')).toBeTruthy()
	await waitFor(() => expect(answered).toBe(true))
}

test('with donations off the donation history is hidden', async () => {
	await renderPanel(false)
	// Time for the payment status to arrive.
	await new Promise((resolve) => setTimeout(resolve, 50))

	expect(screen.queryByText('Mis donaciones')).toBeNull()
	// M4: no "Ayuda" entry until it has content.
	expect(screen.queryByText('Preguntas frecuentes y soporte')).toBeNull()
})

test('with donations on the donation history shows', async () => {
	await renderPanel(true)

	expect(await screen.findByText('Mis donaciones')).toBeTruthy()
})
