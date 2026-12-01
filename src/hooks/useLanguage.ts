import { useLocales } from 'expo-localization'
import { useCallback, useEffect, useState } from 'react'

import { applyLanguagePreference } from '@/i18n'
import {
	getLanguagePreference,
	setLanguagePreference,
} from '@/services/preferences'
import type { LanguagePreference } from '@/types/settings'

// The "Idioma" setting. `language` is null while it's read. Choosing one
// switches the app at once and saves in the background.
export function useLanguage() {
	const [language, setState] = useState<LanguagePreference | null>(null)

	useEffect(() => {
		let cancelled = false

		void getLanguagePreference().then((value) => {
			// A choice made while reading wins over the stored one.
			if (!cancelled) setState((current) => current ?? value)
		})

		return () => {
			cancelled = true
		}
	}, [])

	const setLanguage = useCallback((value: LanguagePreference) => {
		setState(value)
		applyLanguagePreference(value)
		void setLanguagePreference(value)
	}, [])

	return { language, setLanguage }
}

// Root layout: applies the saved language before the first screen renders
// (false until then), and follows the phone's languages while the app runs.
export function useLanguageSetup(): boolean {
	const [ready, setReady] = useState(false)
	const locales = useLocales()

	useEffect(() => {
		void getLanguagePreference().then((value) => {
			applyLanguagePreference(value)
			setReady(true)
		})
	}, [])

	useEffect(() => {
		if (ready) applyLanguagePreference()
	}, [locales, ready])

	return ready
}
