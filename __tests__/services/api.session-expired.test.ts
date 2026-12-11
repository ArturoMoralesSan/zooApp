import { afterEach, expect, jest, test } from '@jest/globals'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import { api, ApiError } from '@/services/api'
import { logout } from '@/services/auth'
import { subscribeSessionExpired } from '@/services/session-expiry'

import { API, server } from '../../test-utils/server'

const expired = jest.fn()
const unsubscribe = subscribeSessionExpired(expired)

afterEach(() => {
	expired.mockClear()
})

const unauthorized = () =>
	HttpResponse.json({ message: 'Unauthenticated.' }, { status: 401 })

test('a wrong password without a session is not an expired session', async () => {
	server.use(http.post(`${API}/login`, unauthorized))

	await expect(api('/login', { method: 'POST' })).rejects.toBeInstanceOf(
		ApiError,
	)
	expect(expired).not.toHaveBeenCalled()
})

test('a 401 on logout leaves the session to logout', async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-logout')
	server.use(http.post(`${API}/logout`, unauthorized))

	await expect(logout()).rejects.toBeInstanceOf(ApiError)
	expect(expired).not.toHaveBeenCalled()
})

test('a rejected token is removed and reported once', async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-vencido')
	server.use(
		http.get(`${API}/profile`, unauthorized),
		http.get(`${API}/tickets`, unauthorized),
	)

	// Two requests fail together, as when a screen loads.
	const results = await Promise.allSettled([api('/profile'), api('/tickets')])

	expect(results.map((result) => result.status)).toEqual([
		'rejected',
		'rejected',
	])
	await expect(SecureStore.getItemAsync('zooapp_token')).resolves.toBeNull()
	expect(expired).toHaveBeenCalledTimes(1)

	unsubscribe()
})
