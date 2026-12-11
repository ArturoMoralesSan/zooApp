import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import Explorar from '@/app/(tabs)/index'

import { servePaymentStatus } from '../../../test-utils/payments'
import { renderWithProviders } from '../../../test-utils/render'
import { routerSpies } from '../../../test-utils/router'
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

async function renderExplore(donationsEnabled: boolean) {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	server.use(
		servePaymentStatus(donationsEnabled),
		http.get(`${API}/explore`, () =>
			HttpResponse.json({ success: true, data: { featured_events: [] } }),
		),
		http.get(`${API}/points/season`, () => HttpResponse.json({ data: null })),
		http.get(`${API}/profile`, () =>
			HttpResponse.json({ data: { id: 1, name: 'Ana', email: 'a@a.test' } }),
		),
	)
	await renderWithProviders(<Explorar />, { auth: true })
	// The status decides this title too, so the donation card is ready.
	await screen.findByText(
		donationsEnabled ? 'Comprar boletos' : 'Precios de boletos',
	)
}

test('with donations off the donation card is hidden', async () => {
	await renderExplore(false)

	expect(screen.queryByText('Apoya al zoológico')).toBeNull()
})

test('with donations on the card opens them', async () => {
	await renderExplore(true)
	await fireEvent.press(await screen.findByText('Apoya al zoológico'))

	expect(routerSpies.push).toHaveBeenCalledWith('/donations')
})
