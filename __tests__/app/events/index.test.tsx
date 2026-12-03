import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import Explorar from '@/app/(tabs)/index'
import EventsScreen from '@/app/events/index'
import type { ExploreEvent } from '@/types/explore'

import { makeUser } from '../../../test-utils/factories'
import { servePaymentStatus } from '../../../test-utils/payments'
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

function makeEvent(id: number, name: string): ExploreEvent {
	return {
		id,
		name,
		slug: name.toLowerCase(),
		description: null,
		type: null,
		start_at: '2026-12-10T17:00:00.000000Z',
		end_at: null,
		image: null,
		capacity: null,
		zone: null,
	}
}

function serveEvents(events: ExploreEvent[]) {
	return http.get(`${API}/events`, () =>
		HttpResponse.json({ success: true, data: { events } }),
	)
}

test('Explorar links to every event', async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	server.use(
		serveCurrentUser(makeUser()),
		servePaymentStatus(false),
		http.get(`${API}/explore`, () =>
			HttpResponse.json({ success: true, data: { featured_events: [] } }),
		),
		http.get(`${API}/points/season`, () => HttpResponse.json({ data: null })),
	)
	await renderWithProviders(<Explorar />, { auth: true })

	await fireEvent.press(await screen.findByText('Ver todos los eventos'))

	expect(routerSpies.push).toHaveBeenCalledWith('/events')
})

test('stacks every event', async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	server.use(
		serveCurrentUser(makeUser()),
		serveEvents([
			makeEvent(1, 'Alimentación de jirafas'),
			makeEvent(2, 'Taller'),
		]),
	)
	await renderWithProviders(<EventsScreen />, { auth: true })

	expect(await screen.findByText('Alimentación de jirafas')).toBeTruthy()
	expect(screen.getByText('Taller')).toBeTruthy()
})

test('says when there are no upcoming events', async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	server.use(serveCurrentUser(makeUser()), serveEvents([]))
	await renderWithProviders(<EventsScreen />, { auth: true })

	expect(await screen.findByText('No hay eventos próximos')).toBeTruthy()
})
