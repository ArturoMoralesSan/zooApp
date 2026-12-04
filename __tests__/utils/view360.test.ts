import { expect, test } from '@jest/globals'

import {
	animalDistance,
	isUntrackedPose,
	rotateAroundY,
	shownAltitude,
	type Vec3,
} from '@/utils/view360'

const AHEAD: Vec3 = [0, 0, -1]

const rounded = (vector: Vec3) =>
	vector.map((value) => Math.round(value * 1e6) / 1e6 + 0)

test('no turn keeps the direction', () => {
	expect(rounded(rotateAroundY([0.3, -0.4, -0.6], 0))).toEqual([
		0.3, -0.4, -0.6,
	])
})

test('turns counter-clockwise seen from above, like a Viro rotation', () => {
	expect(rounded(rotateAroundY(AHEAD, 90))).toEqual([-1, 0, 0])
	expect(rounded(rotateAroundY(AHEAD, -90))).toEqual([1, 0, 0])
	expect(rounded(rotateAroundY(AHEAD, 180))).toEqual([0, 0, 1])
})

test('a full turn and the height are left as they were', () => {
	expect(rounded(rotateAroundY([-0.604, -0.409, -0.684], 360))).toEqual([
		-0.604, -0.409, -0.684,
	])
	expect(rotateAroundY([0, -1, 0], 73)[1]).toBe(-1)
})

test('spots the pose GVR reports before head tracking starts', () => {
	expect(isUntrackedPose([0, -1, 0], [-1, 0, 0])).toBe(true)
	// Tracking running: a reading logged on the phone held upright, and a
	// phone lying flat (close to straight down, but never exactly).
	expect(
		isUntrackedPose(
			[-0.001926642027683556, -0.4425305426120758, -0.8967512845993042],
			[0.005913237575441599, 0.8967321515083313, -0.4425338804721832],
		),
	).toBe(false)
	expect(
		isUntrackedPose([0.0004, -0.99999, 0.0011], [-0.99998, 0.0004, 0.002]),
	).toBe(false)
})

const EYES = 1.4
const FIXED_EYES = 0.7
const BIRD = { size: 1, height: 0.5 }

test('on the ground the distance only depends on the size', () => {
	// The nearest, by its largest side, and the furthest.
	expect(animalDistance(BIRD, 0, EYES, false)).toBe(2.5)
	expect(animalDistance({ size: 3, height: 1 }, 0, EYES, false)).toBeCloseTo(
		3.6,
	)
	expect(animalDistance({ size: 9, height: 4 }, 0, EYES, false)).toBe(6)
	// Taller than the eyes: no further for it (only flying ones are).
	expect(animalDistance({ size: 3, height: 3 }, 0, EYES, false)).toBeCloseTo(
		3.6,
	)
	// The fixed camera moves tall ones back.
	expect(
		animalDistance({ size: 2.5, height: 2.5 }, 0, FIXED_EYES, true),
	).toBeCloseTo(4)
})

test('with the gyroscope a flying animal stands further back', () => {
	expect(animalDistance(BIRD, 1, EYES, false)).toBe(2.5)
	expect(animalDistance(BIRD, 3, EYES, false)).toBeCloseTo(1.7 * 2.1)
	expect(animalDistance(BIRD, 5, EYES, false)).toBe(6)
	expect(shownAltitude(5, BIRD.height, EYES, false)).toBe(5)
})

test('the fixed camera shows it as high as the furthest distance fits', () => {
	expect(shownAltitude(1.5, 0.5, FIXED_EYES, true)).toBe(1.5)
	expect(animalDistance(BIRD, 1.5, FIXED_EYES, true)).toBeCloseTo(3.2)
	// Higher, it moves back faster to stay below the duel's question.
	expect(animalDistance(BIRD, 2.5, FIXED_EYES, true)).toBeCloseTo(2.3 * 2.3)

	const highest = shownAltitude(5, 0.5, FIXED_EYES, true)

	expect(highest).toBeCloseTo(6 / 2.3 + 0.7 - 0.5)
	expect(animalDistance(BIRD, highest, FIXED_EYES, true)).toBeCloseTo(6)
	// Too tall to be raised at all.
	expect(shownAltitude(2, 4.5, FIXED_EYES, true)).toBe(0)
})
