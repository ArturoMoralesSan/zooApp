import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import MiZoo from '@/app/(tabs)/mizoo'
import type { PointSeason } from '@/types/points'
import type { Species } from '@/types/species'

import {
	makeOwnedCard,
	makeUnownedCard,
	makeUser,
} from '../../../test-utils/factories'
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

function makeSpecies(id: number, name: string): Species {
	return {
		id,
		common_name: name,
		scientific_name: null,
		slug: name.toLowerCase(),
		description: `Datos sobre ${name}.`,
		category: null,
		image: null,
	}
}

const SEASON: PointSeason = {
	title: 'Semana del jaguar',
	message: null,
	icon: null,
	color: null,
	cards: [],
	other: [],
}

// One scenario: services/cards keeps the list in the module.
test('MiZoo shows collection progress, a species of the day and how to earn points', async () => {
	// Day 20423 since the epoch: 20423 % 2 = 1, so the second species by id.
	jest.useFakeTimers({ now: new Date(2025, 11, 1, 12), advanceTimers: true })
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')

	const user = makeUser({ points: 120 })
	server.use(
		serveCurrentUser(user),
		http.get(`${API}/profile`, () =>
			HttpResponse.json({ success: true, user }),
		),
		http.get(`${API}/species`, () =>
			HttpResponse.json({
				success: true,
				data: {
					species: [makeSpecies(2, 'Jaguar'), makeSpecies(1, 'Lobo gris')],
				},
			}),
		),
		http.get(`${API}/points/season`, () =>
			HttpResponse.json({ success: true, data: SEASON }),
		),
		serveCards([
			makeOwnedCard({ id: 1 }),
			makeUnownedCard({ id: 2 }),
			makeUnownedCard({ id: 3 }),
		]),
	)

	await renderWithProviders(<MiZoo />, { auth: true })

	// Progress, with the duels map as the next step.
	expect(await screen.findByLabelText('1 de 3 tarjetas')).toBeTruthy()
	await fireEvent.press(screen.getByText('Captura tu próxima tarjeta'))
	expect(routerSpies.push).toHaveBeenCalledWith('/deck/map')

	// Species of the day, opening its detail.
	await fireEvent.press(await screen.findByLabelText('Especie del día: Jaguar'))
	expect(routerSpies.push).toHaveBeenCalledWith('/species/2')

	// The steps, and the season link while one runs.
	expect(screen.getByText('1. Encuentra un código QR')).toBeTruthy()
	await fireEvent.press(await screen.findByText('Ver la temporada de puntos'))
	expect(routerSpies.push).toHaveBeenCalledWith('/points/season')

	// The mock sections are gone.
	expect(screen.queryByText('Logros')).toBeNull()
	expect(screen.queryByText('Recompensas')).toBeNull()

	jest.useRealTimers()
})
