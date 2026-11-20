import { describe, expect, test } from '@jest/globals'

import { mapKeys } from '@/services/map'

// The ZooDeck map's key is its URL. Rounding keeps GPS jitter from
// refetching; checks that block a duel use the raw fix, as POST /duels does.
describe('mapKeys.zoodeck', () => {
	test('without a location, the map of the whole zoo', () => {
		expect(mapKeys.zoodeck(null)).toBe('/map/species')
	})

	test('rounds the position to 4 decimals (about 11 m)', () => {
		expect(mapKeys.zoodeck([-104.691_483_2, 24.022_354_1])).toBe(
			'/map/species?latitude=24.0224&longitude=-104.6915',
		)
	})

	test('rounds the accuracy up to 5 m steps', () => {
		expect(mapKeys.zoodeck([-104.6915, 24.0224], 11)).toBe(
			'/map/species?latitude=24.0224&longitude=-104.6915&accuracy=15',
		)
		expect(mapKeys.zoodeck([-104.6915, 24.0224], 15)).toContain('accuracy=15')
	})

	test('leaves out an unknown accuracy', () => {
		expect(mapKeys.zoodeck([-104.6915, 24.0224], null)).not.toContain(
			'accuracy',
		)
		expect(mapKeys.zoodeck([-104.6915, 24.0224], 0)).not.toContain('accuracy')
	})

	test('exact keeps the raw fix and accuracy', () => {
		expect(mapKeys.zoodeck([-104.691_483_2, 24.022_354_1], 11.5, true)).toBe(
			'/map/species?latitude=24.0223541&longitude=-104.6914832&accuracy=11.5',
		)
	})
})
