import { afterEach, expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'

import SettingsScreen from '@/app/settings'
import { applyLanguagePreference } from '@/i18n'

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
jest.mock(
	'@reactvision/react-viro',
	() =>
		jest.requireActual<typeof import('../../../test-utils/ar')>(
			'../../../test-utils/ar',
		).viroMock,
)
jest.mock(
	'expo-camera',
	() =>
		jest.requireActual<typeof import('../../../test-utils/ar')>(
			'../../../test-utils/ar',
		).expoCameraMock,
)
jest.mock('expo-localization', () => ({
	getLocales: () => [{ languageCode: 'es' }],
	useLocales: () => [{ languageCode: 'es' }],
}))

afterEach(() => applyLanguagePreference('es'))

test('choosing English turns the screen into English at once', async () => {
	await renderWithProviders(<SettingsScreen />)

	// Following the phone by default.
	await fireEvent.press(
		await screen.findByLabelText('Idioma, Como el teléfono'),
	)
	await fireEvent.press(await screen.findByLabelText(/^English\./))

	// The whole screen switched, not only the row.
	expect(await screen.findByLabelText('Language, English')).toBeTruthy()
	expect(screen.getAllByText('Settings').length).toBeGreaterThan(0)
	expect(await SecureStore.getItemAsync('zooapp_pref_language')).toBe('en')

	// In English, the sheet says the zoo's own content stays in Spanish.
	await fireEvent.press(screen.getByLabelText('Language, English'))
	expect(
		await screen.findByText(
			'Species, cards and duel questions come from the zoo and are in Spanish.',
		),
	).toBeTruthy()

	// Back to the phone's language: Spanish again.
	await fireEvent.press(screen.getByLabelText(/^Same as phone\./))
	expect(await screen.findByLabelText('Idioma, Como el teléfono')).toBeTruthy()
})
