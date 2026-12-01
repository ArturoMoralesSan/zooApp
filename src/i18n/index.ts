import { getLocales } from 'expo-localization'

import { en } from '@/i18n/en'
import { es, type Strings } from '@/i18n/es'
import type { AppLanguage, LanguagePreference } from '@/types/settings'

export type { Strings }

const DICTIONARIES: Record<AppLanguage, Strings> = { es, en }

// The language the app shows now. Components read it through useStrings(),
// so a change re-renders them; handlers and services call getStrings() when
// they run. Spanish until the root layout applies the saved preference.
let preference: LanguagePreference = 'es'
let language: AppLanguage = 'es'
const listeners = new Set<() => void>()

// "Como el teléfono": the first Spanish or English language in the phone's
// list; anything else gets English, more likely understood by visitors.
export function resolveLanguage(
	value: LanguagePreference,
	locales: { languageCode: string | null }[] = getLocales(),
): AppLanguage {
	if (value !== 'system') return value

	for (const locale of locales) {
		if (locale.languageCode === 'es' || locale.languageCode === 'en') {
			return locale.languageCode
		}
	}

	return 'en'
}

export function getLanguage(): AppLanguage {
	return language
}

export function getStrings(): Strings {
	return DICTIONARIES[language]
}

// Applies a preference; also called again when the phone's languages change.
export function applyLanguagePreference(
	value: LanguagePreference = preference,
) {
	preference = value
	const next = resolveLanguage(value)

	if (next === language) return

	language = next
	listeners.forEach((listener) => listener())
}

export function subscribeLanguage(listener: () => void): () => void {
	listeners.add(listener)

	return () => {
		listeners.delete(listener)
	}
}
