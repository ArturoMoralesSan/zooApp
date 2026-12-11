import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import MiZoo from '@/app/(tabs)/mizoo'

import { makeUser } from '../../../test-utils/factories'
import { serveCards } from '../../../test-utils/pack'
import { renderWithProviders } from '../../../test-utils/render'
import { routerSpies } from '../../../test-utils/router'
import { API, server } from '../../../test-utils/server'
import { serveCurrentUser } from '../../../test-utils/session'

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
jest.mock('react-native-keyboard-controller', () =>
	jest.requireActual('react-native-keyboard-controller/jest'),
)

// M4: an empty collection invites to scan instead of promising "soon".
test('an empty collection invites to scan an enclosure QR', async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')

	const user = makeUser()
	server.use(
		serveCurrentUser(user),
		http.get(`${API}/profile`, () =>
			HttpResponse.json({ success: true, user }),
		),
		http.get(`${API}/species`, () =>
			HttpResponse.json({ success: true, data: { species: [] } }),
		),
		http.get(`${API}/points/season`, () =>
			HttpResponse.json({ success: true, data: null }),
		),
		serveCards([]),
	)

	await renderWithProviders(<MiZoo />, { auth: true })

	expect(
		await screen.findByText(
			'Escanea el QR de la placa de un recinto y gana tu primera tarjeta.',
		),
	).toBeTruthy()

	await fireEvent.press(screen.getByText('Escanear QR'))
	expect(routerSpies.push).toHaveBeenCalledWith('/duel/scan')
})
