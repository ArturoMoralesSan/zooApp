import { expect, test } from '@jest/globals'

import { focalPointPosition, focalPosition } from '@/utils/focalPosition'

test('focalPosition centres the image without a focal point', () => {
	expect(focalPosition()).toBe('center')
	expect(focalPosition(null, null)).toBe('center')
	expect(focalPosition(0.3, null)).toBe('center')
	expect(focalPosition(undefined, 0.3)).toBe('center')
})

test('focalPosition maps x and y to left and top percentages', () => {
	expect(focalPosition(0.25, 0.8)).toEqual({ left: '25%', top: '80%' })
	expect(focalPosition(0, 1)).toEqual({ left: '0%', top: '100%' })
	expect(focalPosition(0.333, 0.6667)).toEqual({ left: '33%', top: '67%' })
})

test('focalPosition clamps values outside 0–1', () => {
	expect(focalPosition(-0.2, 1.5)).toEqual({ left: '0%', top: '100%' })
})

test('focalPointPosition reads a { x, y } point', () => {
	expect(focalPointPosition({ x: 0.5, y: 0.1 })).toEqual({
		left: '50%',
		top: '10%',
	})
	expect(focalPointPosition(null)).toBe('center')
	expect(focalPointPosition(undefined)).toBe('center')
})
