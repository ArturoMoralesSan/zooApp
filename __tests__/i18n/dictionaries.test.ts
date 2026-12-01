import { expect, test } from '@jest/globals'

import { en } from '@/i18n/en'
import { es } from '@/i18n/es'

type Tree = Record<string, unknown>

// Every key of the Spanish texts, with what it holds.
function shape(tree: Tree, path = ''): Record<string, string> {
	return Object.fromEntries(
		Object.entries(tree).flatMap(([key, value]) => {
			const at = path ? `${path}.${key}` : key

			if (value && typeof value === 'object') {
				return Object.entries(shape(value as Tree, at))
			}

			return [[at, typeof value]]
		}),
	)
}

// The typecheck already asks for every key; this also catches a string
// where a function is expected, or an empty text.
test('English has the same keys and kinds as Spanish', () => {
	expect(shape(en as unknown as Tree)).toEqual(shape(es as unknown as Tree))
})

test('no English text is empty or left in Spanish punctuation', () => {
	const texts = Object.entries(shape(en as unknown as Tree))
		.filter(([, kind]) => kind === 'string')
		// Text around bold values: an empty piece is fine there.
		.filter(([path]) => !path.startsWith('points.toNext.'))
		.map(([path]) =>
			path.split('.').reduce<unknown>((node, key) => (node as Tree)[key], en),
		)

	for (const text of texts) {
		expect(text).not.toMatch(/[¿¡]/)
	}

	expect(texts.filter((text) => text === '')).toEqual([])
	// Spanish needs no language note; English must explain the zoo's content.
	expect(es.settings.languageNote).toBe('')
})
