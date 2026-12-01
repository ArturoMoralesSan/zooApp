import { expect, test } from '@jest/globals'
import { act, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import { useAuth } from '@/contexts/AuthContext'

import { renderHookWithProviders } from '../../test-utils/render'
import { API, server } from '../../test-utils/server'
import { seedSignedInUser, serveCurrentUser } from '../../test-utils/session'

// The server deleted the account and revoked the token: nothing of it may
// stay on the phone.
test('a deleted account leaves no session, cards or cache behind', async () => {
	const { user, cards, copy, bin } = await seedSignedInUser()
	const requests: { auth: string | null; body: unknown }[] = []

	server.use(
		serveCurrentUser(user),
		http.delete(`${API}/account`, async ({ request }) => {
			requests.push({
				auth: request.headers.get('Authorization'),
				body: await request.json(),
			})

			return new HttpResponse(null, { status: 204 })
		}),
	)

	const { result } = await renderHookWithProviders(() => useAuth(), {
		auth: true,
	})

	await waitFor(() => expect(result.current.user?.id).toBe(user.id))

	await act(() => result.current.deleteAccount('secreto123'))

	expect(requests).toEqual([
		{ auth: 'Bearer token-de-prueba', body: { password: 'secreto123' } },
	])

	expect(copy.exists).toBe(false)
	expect(cards.exists).toBe(false)
	// The shared encrypted pack has no personal data, as on logout.
	expect(bin.exists).toBe(true)

	await expect(SecureStore.getItemAsync('zooapp_token')).resolves.toBeNull()
	await expect(SecureStore.getItemAsync('zooapp_pack_user')).resolves.toBeNull()

	expect(result.current.user).toBeNull()
	expect(result.current.isAuthenticated).toBe(false)
})
