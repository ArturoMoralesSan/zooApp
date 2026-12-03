import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import Explorar from '@/app/(tabs)/index'
import EventDetailScreen from '@/app/events/[id]'
import EventsScreen from '@/app/events/index'
import type { ExploreEvent } from '@/types/explore'

import { makeUser } from '../../../test-utils/factories'
import { servePaymentStatus } from '../../../test-utils/payments'
import { renderWithProviders } from '../../../test-utils/render'
import { routerSpies, searchParams } from '../../../test-utils/router'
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
		is_featured: false,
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

test('filters by type and opens the detail', async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	server.use(
		serveCurrentUser(makeUser()),
		serveEvents([
			{ ...makeEvent(1, 'Alimentación de jirafas'), type: 'Alimentación' },
			{ ...makeEvent(2, 'Taller de reciclaje'), type: 'Taller' },
		]),
	)
	await renderWithProviders(<EventsScreen />, { auth: true })

	await fireEvent.press(await screen.findByText('Taller'))

	expect(screen.queryByText('Alimentación de jirafas')).toBeNull()
	expect(screen.getByText('1 evento')).toBeTruthy()

	await fireEvent.press(screen.getByText('Taller de reciclaje'))
	expect(routerSpies.push).toHaveBeenCalledWith('/events/2')

	await fireEvent.press(screen.getByText('Limpiar filtros'))
	expect(screen.getByText('Alimentación de jirafas')).toBeTruthy()
})

test('says when no event matches the search', async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	server.use(
		serveCurrentUser(makeUser()),
		serveEvents([makeEvent(1, 'Taller')]),
	)
	await renderWithProviders(<EventsScreen />, { auth: true })
	await screen.findByText('Taller')

	await fireEvent.changeText(
		screen.getByPlaceholderText('Nombre, tipo o zona'),
		'pingüinos',
	)

	expect(await screen.findByText('Ningún evento coincide')).toBeTruthy()
})

test('shows the event detail', async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	searchParams.mockReturnValue({ id: '7' })
	server.use(
		serveCurrentUser(makeUser()),
		http.get(`${API}/events/7`, () =>
			HttpResponse.json({
				success: true,
				data: {
					...makeEvent(7, 'Noche de búhos'),
					description: 'Recorrido nocturno con guía.',
					capacity: 25,
					is_featured: true,
					zone: { id: 3, name: 'Bosque' },
				},
			}),
		),
	)
	await renderWithProviders(<EventDetailScreen />, { auth: true })

	expect(await screen.findByText('Recorrido nocturno con guía.')).toBeTruthy()
	expect(screen.getByText('Bosque')).toBeTruthy()
	expect(screen.getByText('25 personas')).toBeTruthy()
	expect(screen.getByText('Destacado')).toBeTruthy()
})
