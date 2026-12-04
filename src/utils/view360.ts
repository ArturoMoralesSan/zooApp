import type { Dimensions } from '@/utils/shadow'

export type Vec3 = [number, number, number]

// The animal stands at least this far away, further if it's big, so it
// fits in view without the user stepping back.
export const MIN_DISTANCE = 2.5
const MAX_DISTANCE = 6
const DISTANCE_PER_SIZE = 1.2
// The fixed camera can't be tilted up: a tall animal (the ostrich) stands
// further back, so its head stays below the duel's question.
const FIXED_DISTANCE_PER_HEIGHT = 1.6
// With the gyroscope a flying animal stands this far back for each metre its
// top is above the eyes: seen about 30° up, not overhead.
const DISTANCE_PER_RISE = 1.7
// Further with the fixed camera, so its top stays below a three-line duel
// question (measured on a phone).
const FIXED_DISTANCE_PER_RISE = 2.3

// How high the animal is shown. The fixed camera can't look up, so there its
// top stays where the furthest distance still fits it.
export function shownAltitude(
	altitude: number,
	height: number,
	eyeHeight: number,
	fixedCamera: boolean,
) {
	if (!fixedCamera) return altitude

	const room = MAX_DISTANCE / FIXED_DISTANCE_PER_RISE + eyeHeight - height

	return Math.max(0, Math.min(altitude, room))
}

// How far away the animal stands, with its base `altitude` metres (as shown)
// over the ground.
export function animalDistance(
	{ size, height }: Pick<Dimensions, 'size' | 'height'>,
	altitude: number,
	eyeHeight: number,
	fixedCamera: boolean,
) {
	const top = altitude + height
	const perRise = fixedCamera ? FIXED_DISTANCE_PER_RISE : DISTANCE_PER_RISE

	return Math.min(
		MAX_DISTANCE,
		Math.max(
			MIN_DISTANCE,
			size * DISTANCE_PER_SIZE,
			fixedCamera ? top * FIXED_DISTANCE_PER_HEIGHT : 0,
			altitude > 0 ? (top - eyeHeight) * perRise : 0,
		),
	)
}

// Turns a direction around the vertical axis the way a Viro node's
// rotation [0, degrees, 0] does: positive is counter-clockwise seen from
// above, so -Z (straight ahead) turned 90° points to -X.
export function rotateAroundY([x, y, z]: Vec3, degrees: number): Vec3 {
	const angle = (degrees * Math.PI) / 180
	const cos = Math.cos(angle)
	const sin = Math.sin(angle)

	return [x * cos + z * sin, y, z * cos - x * sin]
}

// The pose GVR reports before its head tracking starts: looking straight
// down with the phone's top to -X, exactly. Real sensor readings never land
// on these round numbers, even with the phone lying flat.
export function isUntrackedPose(forward: number[], up: number[]) {
	return (
		forward[0] === 0 &&
		forward[1] === -1 &&
		forward[2] === 0 &&
		up[0] === -1 &&
		up[1] === 0 &&
		up[2] === 0
	)
}
