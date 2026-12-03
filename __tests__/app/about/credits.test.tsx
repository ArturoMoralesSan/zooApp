import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'

import CreditsScreen from '@/app/about/credits'

import { CREDITS, serveCredits } from '../../../test-utils/credits'
import { makeOwnedCard } from '../../../test-utils/factories'
import { serveCards } from '../../../test-utils/pack'
import { renderWithProviders } from '../../../test-utils/render'
import { server } from '../../../test-utils/server'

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

test('names the cards won, hides the rest, and filters cards and species', async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	// Won the hippo (card 2), not the jaguar (card 1).
	server.use(
		serveCredits(),
		serveCards([makeOwnedCard({ id: 2, name: 'Hipopótamo' })]),
	)

	await renderWithProviders(<CreditsScreen />)

	expect(await screen.findByText('Hipopótamo')).toBeTruthy()
	expect(screen.getByText('Tarjeta por descubrir')).toBeTruthy()
	// The hidden card's credits still show.
	expect(
		screen.getByText('Imagen generada con IA (Adobe Firefly)'),
	).toBeTruthy()
	// The cards block is headed; species come after it (past the first
	// render batch here).
	expect(screen.getByRole('header', { name: 'Tarjetas' })).toBeTruthy()
	expect(screen.queryByText('Jaguar')).toBeNull()

	await fireEvent.press(screen.getByText('Especies'))

	expect(
		screen.queryByText('Imagen generada con IA (Adobe Firefly)'),
	).toBeNull()
	// Species are public: the jaguar's name shows, with its photos.
	expect(screen.getByText('Jaguar')).toBeTruthy()
	expect(screen.getByText('Imagen principal')).toBeTruthy()
	expect(screen.getByText('Galería')).toBeTruthy()
	expect(screen.getByText('Obra propia')).toBeTruthy()
})

test('leaves the filters out when there are only cards', async () => {
	server.use(
		serveCredits({
			...CREDITS,
			data: CREDITS.data.filter((section) => section.type === 'card'),
		}),
		serveCards([]),
	)

	await renderWithProviders(<CreditsScreen />)

	expect(
		await screen.findByText('Imagen generada con IA (Adobe Firefly)'),
	).toBeTruthy()
	expect(screen.queryByText('Especies')).toBeNull()
	expect(screen.queryByText('Tarjetas')).toBeNull()
})
