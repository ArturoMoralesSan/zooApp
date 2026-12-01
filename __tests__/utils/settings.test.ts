import { expect, test } from '@jest/globals'

import {
	autoGraphicsLevel,
	GRAPHICS_PRESETS,
	graphicsLoad,
	resolveGraphics,
} from '@/utils/settings'

const GB = 1024 ** 3

test('auto picks Alta from 6 GB, Media on 4 GB phones', () => {
	// The system reports less than the box: about 5.5 for 6 GB, 3.4 for 4.
	expect(autoGraphicsLevel({ totalMemory: 5.5 * GB })).toBe('high')
	expect(autoGraphicsLevel({ totalMemory: 8 * GB })).toBe('high')
	expect(autoGraphicsLevel({ totalMemory: 3.4 * GB })).toBe('medium')
	expect(autoGraphicsLevel({ totalMemory: 4.8 * GB })).toBe('medium')
})

test('auto saves on little memory, or when the phone doesn’t say', () => {
	expect(autoGraphicsLevel({ totalMemory: 2.8 * GB })).toBe('saver')
	expect(autoGraphicsLevel({ totalMemory: null })).toBe('saver')
})

test('Media drops only the AR live shadow', () => {
	expect(GRAPHICS_PRESETS.medium).toEqual({
		...GRAPHICS_PRESETS.high,
		arLiveShadow: false,
	})
})

test('the load grows with the effects; one level per preset', () => {
	expect(graphicsLoad(GRAPHICS_PRESETS.high)).toEqual({
		share: 1,
		level: 'high',
	})
	expect(graphicsLoad(GRAPHICS_PRESETS.medium).level).toBe('medium')
	expect(graphicsLoad(GRAPHICS_PRESETS.saver).level).toBe('low')
	// The savanna and the AR shadow weigh most: either one alone, medium.
	expect(
		graphicsLoad({ ...GRAPHICS_PRESETS.saver, view360Scenario: true }).level,
	).toBe('medium')
	expect(
		graphicsLoad({ ...GRAPHICS_PRESETS.saver, arLiveShadow: true }).level,
	).toBe('medium')
})

test('a level resolves to its effects; Personalizada to the user’s mix', () => {
	const recent = { totalMemory: 8 * GB }
	const mid = { totalMemory: 3.6 * GB }
	const old = { totalMemory: 2 * GB }
	const mix = { ...GRAPHICS_PRESETS.saver, view360Scenario: true }

	expect(resolveGraphics('high', mix, old)).toEqual(GRAPHICS_PRESETS.high)
	expect(resolveGraphics('saver', mix, recent)).toEqual(GRAPHICS_PRESETS.saver)
	expect(resolveGraphics('auto', mix, recent)).toEqual(GRAPHICS_PRESETS.high)
	expect(resolveGraphics('medium', mix, old)).toEqual(GRAPHICS_PRESETS.medium)
	expect(resolveGraphics('auto', mix, mid)).toEqual(GRAPHICS_PRESETS.medium)
	expect(resolveGraphics('auto', mix, old)).toEqual(GRAPHICS_PRESETS.saver)
	expect(resolveGraphics('custom', mix, recent)).toEqual(mix)
	// The 360° shadow needs the savanna.
	expect(
		resolveGraphics(
			'custom',
			{ ...GRAPHICS_PRESETS.high, view360Scenario: false },
			recent,
		).view360LiveShadow,
	).toBe(false)
})
