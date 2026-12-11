import { expect, jest, test } from '@jest/globals'
import { waitFor } from '@testing-library/react-native'
import { File } from 'expo-file-system'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import { useAuth } from '@/contexts/AuthContext'

import { renderHookWithProviders } from '../../test-utils/render'
import { routerSpies } from '../../test-utils/router'
import { API, server } from '../../test-utils/server'
import { seedSignedInUser } from '../../test-utils/session'

jest.mock(
	'expo-router',
	() =>
		jest.requireActual<typeof import('../../test-utils/router')>(
			'../../test-utils/router',
		).expoRouterMock,
)

// A1: the server rejects the stored token (expired or revoked).
test('a 401 clears the session and the phone, and opens the login', async () => {
	const { cards, copy, bin } = await seedSignedInUser()
	const profile = new File(cards, 'profile.json')
	const tickets = new File(cards, 'tickets.json')

	profile.write('{"id":7,"qr_token":"qr-de-ana"}')
	tickets.write('[]')

	server.use(
		http.get(`${API}/user`, () =>
			HttpResponse.json({ message: 'Unauthenticated.' }, { status: 401 }),
		),
	)

	const { result } = await renderHookWithProviders(() => useAuth(), {
		auth: true,
	})

	await waitFor(() =>
		expect(routerSpies.replace).toHaveBeenCalledWith({
			pathname: '/login',
			params: { sessionExpired: '1' },
		}),
	)

	await expect(SecureStore.getItemAsync('zooapp_token')).resolves.toBeNull()
	// The saved profile (with its QR), tickets and cards go, as on logout.
	expect(profile.exists).toBe(false)
	expect(tickets.exists).toBe(false)
	expect(copy.exists).toBe(false)
	expect(bin.exists).toBe(true)
	expect(result.current.isAuthenticated).toBe(false)
	expect(routerSpies.replace).toHaveBeenCalledTimes(1)
})
