import { expect, test } from '@jest/globals'
import { File, Paths } from 'expo-file-system'
import { http, HttpResponse } from 'msw'

import { getProfile } from '@/services/profile'
import { getMyTickets } from '@/services/tickets'

import { makeUser } from '../../test-utils/factories'
import { seedPackUser } from '../../test-utils/pack'
import { API, server } from '../../test-utils/server'

// C1: the personal QR and the tickets must open at the gate without signal.
test('profile and tickets loaded once still load offline', async () => {
	const user = makeUser({ qr_token: 'qr-de-ana' })
	const ticket = { id: 3, status: 'active', qr_token: 'qr-boleto' }

	await seedPackUser(user.id)
	server.use(
		http.get(`${API}/profile`, () =>
			HttpResponse.json({ success: true, user }),
		),
		http.get(`${API}/tickets`, () => HttpResponse.json({ data: [ticket] })),
	)

	await expect(getProfile()).resolves.toEqual(user)
	await expect(getMyTickets()).resolves.toEqual([ticket])

	// Saved in the user's folder, which logout deletes.
	expect(
		new File(Paths.document, 'cards', String(user.id), 'profile.json').exists,
	).toBe(true)

	server.use(
		http.get(`${API}/profile`, () => HttpResponse.error()),
		http.get(`${API}/tickets`, () => HttpResponse.error()),
	)

	await expect(getProfile()).resolves.toEqual(user)
	await expect(getMyTickets()).resolves.toEqual([ticket])

	// A server error is not a lost connection: it isn't hidden.
	server.use(
		http.get(`${API}/profile`, () =>
			HttpResponse.json({ message: 'Error' }, { status: 500 }),
		),
	)

	await expect(getProfile()).rejects.toThrow()
})
