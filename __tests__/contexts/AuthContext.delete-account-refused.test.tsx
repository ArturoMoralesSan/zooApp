import { expect, test } from '@jest/globals'
import { act, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import { useAuth } from '@/contexts/AuthContext'
import { ApiValidationError } from '@/services/api'

import { renderHookWithProviders } from '../../test-utils/render'
import { API, server } from '../../test-utils/server'
import { seedSignedInUser, serveCurrentUser } from '../../test-utils/session'

test('a wrong password keeps the session and everything on the phone', async () => {
	const { user, copy } = await seedSignedInUser()

	server.use(
		serveCurrentUser(user),
		http.delete(`${API}/account`, () =>
			HttpResponse.json(
				{
					message: 'La contraseña es incorrecta.',
					errors: { password: ['La contraseña es incorrecta.'] },
				},
				{ status: 422 },
			),
		),
	)

	const { result } = await renderHookWithProviders(() => useAuth(), {
		auth: true,
	})

	await waitFor(() => expect(result.current.user?.id).toBe(user.id))

	let error: unknown

	await act(async () => {
		try {
			await result.current.deleteAccount('otra')
		} catch (caught) {
			error = caught
		}
	})

	expect(error).toBeInstanceOf(ApiValidationError)
	expect(copy.exists).toBe(true)
	await expect(SecureStore.getItemAsync('zooapp_token')).resolves.toBe(
		'token-de-prueba',
	)
	expect(result.current.user?.id).toBe(user.id)
})
