import { expect, test } from '@jest/globals'

import { getStrings } from '@/i18n'
import { validatePostalCode } from '@/utils/auth'

test('the postal code is optional, and when written has 5 digits', () => {
	const s = getStrings()

	expect(validatePostalCode(s, '')).toBeUndefined()
	expect(validatePostalCode(s, '  ')).toBeUndefined()
	expect(validatePostalCode(s, '34000')).toBeUndefined()
	expect(validatePostalCode(s, '3400')).toBe(
		'El código postal debe tener 5 dígitos.',
	)
	expect(validatePostalCode(s, '34000a')).toBe(
		'El código postal debe tener 5 dígitos.',
	)
})
