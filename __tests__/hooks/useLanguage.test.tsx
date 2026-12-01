import { afterEach, expect, jest, test } from '@jest/globals'
import { act, renderHook, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'

import { useLanguage, useLanguageSetup } from '@/hooks/useLanguage'
import { useStrings } from '@/hooks/useStrings'
import { applyLanguagePreference, getLanguage } from '@/i18n'

jest.mock('expo-localization', () => ({
	getLocales: () => [{ languageCode: 'fr' }],
	useLocales: () => [{ languageCode: 'fr' }],
}))

const KEY = 'zooapp_pref_language'

afterEach(() => applyLanguagePreference('es'))

test('the app follows the phone until a language is chosen', async () => {
	const { result } = await renderHook(() => useLanguageSetup())

	await waitFor(() => expect(result.current).toBe(true))
	// A French phone: not Spanish or English, so English.
	expect(getLanguage()).toBe('en')
})

test('the setup applies the saved language before saying it is ready', async () => {
	await SecureStore.setItemAsync(KEY, 'es')

	const { result } = await renderHook(() => useLanguageSetup())

	await waitFor(() => expect(result.current).toBe(true))
	expect(getLanguage()).toBe('es')
})

test('choosing a language switches the texts at once and is saved', async () => {
	const { result } = await renderHook(() => ({
		language: useLanguage(),
		strings: useStrings(),
	}))

	await waitFor(() => expect(result.current.language.language).toBe('system'))
	expect(result.current.strings.settings.title).toBe('Configuración')

	await act(async () => result.current.language.setLanguage('en'))

	expect(result.current.language.language).toBe('en')
	expect(result.current.strings.settings.title).toBe('Settings')
	expect(await SecureStore.getItemAsync(KEY)).toBe('en')
})
