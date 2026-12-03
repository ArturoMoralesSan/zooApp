import { expect, jest, test } from '@jest/globals'
import { screen, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import DonationsHistoryScreen from '@/app/donations/history'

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

test.each([
	[true, 'offers donating'],
	[false, 'offers nothing to do'],
])('an empty history with donations on=%s %s', async (enabled) => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	server.use(
		servePaymentStatus(enabled),
		http.get(`${API}/donations`, () =>
			HttpResponse.json({ success: true, data: { donations: [] } }),
		),
	)
	await renderWithProviders(<DonationsHistoryScreen />)

	expect(await screen.findByText('No tienes donaciones')).toBeTruthy()

	if (enabled) {
		expect(await screen.findByText('Hacer una donación')).toBeTruthy()
	} else {
		await waitFor(() =>
			expect(screen.queryByText('Hacer una donación')).toBeNull(),
		)
	}
})
