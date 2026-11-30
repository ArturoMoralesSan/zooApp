import { expect, jest, test } from '@jest/globals'
import { screen } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import TicketsScreen from '@/app/tickets/index'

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

function serve(ticketsEnabled: boolean) {
	server.use(
		http.get(`${API}/tickets/types`, () =>
			HttpResponse.json([{ id: 1, name: 'Adulto', price: 80 }]),
		),
		http.get(`${API}/payments/status`, () =>
			HttpResponse.json({
				success: true,
				data: { tickets_enabled: ticketsEnabled, donations_enabled: false },
			}),
		),
	)
}

test('without online payments it only lists prices', async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	serve(false)
	await renderWithProviders(<TicketsScreen />)

	expect(await screen.findByText('Adulto')).toBeTruthy()
	expect(screen.getByText('Compra en taquilla')).toBeTruthy()
	expect(screen.queryByText('Continuar')).toBeNull()
	expect(screen.queryByText('Total a pagar')).toBeNull()
})

test('with online payments it lets the visitor pick tickets', async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	serve(true)
	await renderWithProviders(<TicketsScreen />)

	expect(await screen.findByText('Total a pagar')).toBeTruthy()
	expect(screen.getByText('Continuar')).toBeTruthy()
	expect(screen.queryByText('Compra en taquilla')).toBeNull()
})
