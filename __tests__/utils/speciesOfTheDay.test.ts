import { describe, expect, test } from '@jest/globals'

import { speciesOfTheDay } from '@/utils/speciesOfTheDay'

const LIST = [{ id: 3 }, { id: 1 }, { id: 7 }, { id: 5 }]

describe('speciesOfTheDay', () => {
	test('returns undefined for an empty list', () => {
		expect(speciesOfTheDay([])).toBeUndefined()
	})

	test('keeps the same pick all day, local time', () => {
		const morning = speciesOfTheDay(LIST, new Date(2026, 11, 1, 0, 5))
		const night = speciesOfTheDay(LIST, new Date(2026, 11, 1, 23, 55))

		expect(night).toBe(morning)
	})

	test('moves to the next species the next day', () => {
		const sorted = [...LIST].sort((a, b) => a.id - b.id)
		const today = speciesOfTheDay(LIST, new Date(2026, 11, 1, 12))
		const tomorrow = speciesOfTheDay(LIST, new Date(2026, 11, 2, 12))

		expect(sorted.indexOf(tomorrow!)).toBe(
			(sorted.indexOf(today!) + 1) % sorted.length,
		)
	})

	test("doesn't depend on the order the server sends", () => {
		const day = new Date(2026, 11, 1, 12)

		expect(speciesOfTheDay([...LIST].reverse(), day)?.id).toBe(
			speciesOfTheDay(LIST, day)?.id,
		)
	})
})
