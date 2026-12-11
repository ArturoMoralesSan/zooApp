import { afterEach, expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import { File } from 'expo-file-system'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import Panel from '@/app/(tabs)/panel'
import { subscribeOffline } from '@/services/offline-notice'

import { serveDiplomaStatus } from '../../../test-utils/diploma'
import { makeUser } from '../../../test-utils/factories'
import { seedPackUser } from '../../../test-utils/pack'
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

const notices: (string | undefined)[] = []
const unsubscribe = subscribeOffline((message) => notices.push(message))

afterEach(() => {
	notices.length = 0
})

async function renderOffline() {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	server.use(
		servePaymentStatus(false),
		serveDiplomaStatus(false),
		http.get(`${API}/profile`, () => HttpResponse.error()),
	)
	await renderWithProviders(<Panel />, { auth: true })
}

test('the saved profile opens the personal QR without signal', async () => {
	const user = makeUser({ qr_token: 'qr-de-ana' })
	const dir = await seedPackUser(user.id)

	new File(dir, 'profile.json').write(JSON.stringify(user))

	await renderOffline()

	expect(await screen.findByText(user.name)).toBeTruthy()

	await fireEvent.press(screen.getByText('Mi código QR'))

	expect(
		await screen.findByText(
			'Presenta este código en taquilla para identificar tu cuenta.',
		),
	).toBeTruthy()
	expect(notices).toEqual([])
})

test('never loaded: the notice says to connect once to save it', async () => {
	await renderOffline()
	await screen.findByText('Mi código QR')
	await fireEvent.press(screen.getByText('Mi código QR'))

	expect(notices).toContain(
		'Conéctate a internet una vez para guardar tu código QR en el teléfono.',
	)

	unsubscribe()
})
