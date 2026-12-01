import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'

import AnimalViewSettingsScreen from '@/app/settings/view'

import { renderWithProviders } from '../../../test-utils/render'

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

// Both sections have the same options: [cards, duels].
const options = (label: string) =>
	screen.getAllByRole('radio', { name: new RegExp(`^${label}[.,]`) })

test('cards and duels each start on their recommended view', async () => {
	await renderWithProviders(<AnimalViewSettingsScreen />)

	const [cardsAr, duelsAr] = await screen.findAllByRole('radio', {
		name: /^Realidad aumentada \(AR\)/,
	})
	const [cards360, duels360] = options('Vista 360°')

	expect(cardsAr).toBeChecked()
	expect(cardsAr).toHaveAccessibleName(
		/^Realidad aumentada \(AR\), Recomendada\./,
	)
	expect(cards360).not.toBeChecked()
	expect(duels360).toBeChecked()
	expect(duels360).toHaveAccessibleName(/^Vista 360°, Recomendada\./)
	expect(duelsAr).not.toBeChecked()
})

test('choosing in one section saves it without touching the other', async () => {
	await renderWithProviders(<AnimalViewSettingsScreen />)

	await screen.findAllByRole('radio', { name: /^Vista 360°/ })
	await fireEvent.press(options('Vista 360°')[0])

	expect(options('Vista 360°')[0]).toBeChecked()
	expect(await SecureStore.getItemAsync('zooapp_pref_animal_view')).toBe('360')
	expect(await SecureStore.getItemAsync('zooapp_pref_duel_view')).toBeNull()

	await fireEvent.press(options('Realidad aumentada \\(AR\\)')[1])

	expect(options('Realidad aumentada \\(AR\\)')[1]).toBeChecked()
	expect(await SecureStore.getItemAsync('zooapp_pref_duel_view')).toBe('ar')
	expect(await SecureStore.getItemAsync('zooapp_pref_animal_view')).toBe('360')
})
