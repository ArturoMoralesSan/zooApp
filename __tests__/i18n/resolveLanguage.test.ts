import { describe, expect, test } from '@jest/globals'

import { resolveLanguage } from '@/i18n'

const locales = (...codes: (string | null)[]) =>
	codes.map((languageCode) => ({ languageCode }))

describe('resolveLanguage', () => {
	test('an explicit choice wins over the phone', () => {
		expect(resolveLanguage('es', locales('en'))).toBe('es')
		expect(resolveLanguage('en', locales('es'))).toBe('en')
	})

	test("'system' takes the first Spanish or English language of the phone", () => {
		expect(resolveLanguage('system', locales('es'))).toBe('es')
		expect(resolveLanguage('system', locales('en'))).toBe('en')
		// French first, Spanish second: Spanish.
		expect(resolveLanguage('system', locales('fr', 'es', 'en'))).toBe('es')
	})

	test("'system' falls back to English for any other language", () => {
		expect(resolveLanguage('system', locales('fr'))).toBe('en')
		expect(resolveLanguage('system', locales(null))).toBe('en')
		expect(resolveLanguage('system', [])).toBe('en')
	})
})
