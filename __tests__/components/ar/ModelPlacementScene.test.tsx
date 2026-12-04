import { afterEach, beforeEach, expect, jest, test } from '@jest/globals'
import { act, render, screen } from '@testing-library/react-native'

import {
	ModelPlacementScene,
	type ModelPlacementSceneProps,
} from '@/components/ar/ModelPlacementScene'
import {
	type BoundingBox,
	fitDistance,
	floatPosition,
	raised,
} from '@/utils/arPlacement'
import { GRAPHICS_PRESETS } from '@/utils/settings'
import {
	blobSize,
	lightFromCamera,
	receiverSize,
	shadowCameraFrom,
} from '@/utils/shadow'
import type { Vec3 } from '@/utils/view360'

import { sceneWorld } from '../../../test-utils/ar'

jest.mock('@reactvision/react-viro', () => {
	const ar = jest.requireActual<typeof import('../../../test-utils/ar')>(
		'../../../test-utils/ar',
	)

	return { ...ar.viroMock, ...ar.viroSceneStubs }
})

// A bird with its wings open: 1 m wide, 0.5 m tall.
const BIRD: BoundingBox = {
	minX: -0.5,
	maxX: 0.5,
	minY: 0,
	maxY: 0.5,
	minZ: -0.2,
	maxZ: 0.2,
}
const DIMENSIONS = { size: 1, footprint: 1, height: 0.5 }
// The phone, 1.4 m over the floor.
const CAMERA = [0, 1.4, 0]
const LEVEL = { position: CAMERA, forward: [0, 0, -1], up: [0, 1, 0] }
const FLOOR_POINT: Vec3 = [0, 0, -2]
const FLOOR_HIT = {
	type: 'ExistingPlaneUsingExtent',
	transform: { position: FLOOR_POINT, rotation: [0, 0, 0] },
}

beforeEach(() => {
	jest.useFakeTimers()
	sceneWorld.box = BIRD
	sceneWorld.camera = LEVEL
})

afterEach(() => {
	jest.useRealTimers()
})

const scene = (props: Partial<ModelPlacementSceneProps>) => {
	const viroAppProps: ModelPlacementSceneProps = {
		modelUrl: 'https://example.test/aguila.glb',
		altitude: 0,
		placement: 'plane',
		graphics: GRAPHICS_PRESETS.high,
		onPlaced: jest.fn(),
		onModelLoaded: jest.fn(),
		onModelError: jest.fn(),
		...props,
	}

	return <ModelPlacementScene sceneNavigator={{ viroAppProps }} />
}

const model = () => screen.getByTestId('Viro3DObject')
const modelNode = () => model().parent
const quad = (receiver: boolean) =>
	screen
		.getAllByTestId('ViroQuad')
		.find((item) => Boolean(item.props.arShadowReceiver) === receiver)
const sun = () => screen.getByTestId('ViroDirectionalLight').props

const expectVector = (actual: Vec3, expected: Vec3) =>
	expected.forEach((value, i) => expect(actual[i]).toBeCloseTo(value))

// The blob's and receiver's sizes, and the shadow camera over the animal.
function expectShadows(altitude: number) {
	expect(quad(false)?.props.width).toBeCloseTo(blobSize(1))
	expect(quad(false)?.props.position[1]).toBeLessThan(0.01)
	expect(quad(true)?.props.width).toBeCloseTo(
		receiverSize(DIMENSIONS, altitude),
	)
	expect(quad(true)?.props.position).toBeUndefined()
	expectVector(
		sun().shadowOrthographicPosition,
		shadowCameraFrom(
			raised(FLOOR_POINT, altitude),
			lightFromCamera(FLOOR_POINT, CAMERA),
		),
	)
	expect(sun().shadowOrthographicSize).toBe(3)
}

test.each([0, 2.5])(
	'plane: at %s m only the animal rises over the tapped point',
	async (altitude) => {
		await render(scene({ altitude }))
		await act(async () =>
			screen
				.getByTestId('ViroARPlaneSelector')
				.props.onPlaneSelected({ anchorId: 'a' }, FLOOR_POINT),
		)
		await act(async () => model().props.onLoadEnd())

		// The node (and the shadows in it) stay on the floor.
		expect(modelNode()?.props.position).toEqual(FLOOR_POINT)
		expect(model().props.position).toEqual([0, altitude, 0])
		expect(quad(false)?.parent?.parent).toBe(modelNode())
		expect(quad(false)?.parent?.props.position).toBeUndefined()
		expectShadows(altitude)
	},
)

const hitTest = (hits: object[]) =>
	act(async () =>
		screen.getByTestId('ViroARScene').props.onCameraARHitTest({
			hitTestResults: hits,
			cameraOrientation: LEVEL,
		}),
	)

const FLOATING = floatPosition(LEVEL, fitDistance(BIRD), 0.5)

test.each([0, 2.5])(
	'auto: at %s m the animal floats as always, then rises over the ring',
	async (altitude) => {
		const onPlaced = jest.fn()
		const props = { altitude, placement: 'auto', onPlaced } as const
		const { rerender } = await render(scene(props))

		await act(async () => model().props.onLoadEnd())

		// No floor yet: ahead of the camera, whatever its altitude.
		await hitTest([])
		expectVector(modelNode()?.props.position, FLOATING)

		// Over the floor it glides up, while the ring and blob stay on it.
		await act(async () => jest.advanceTimersByTime(50))
		await hitTest([FLOOR_HIT])

		const target = raised(FLOOR_POINT, altitude)
		const ring = screen.getByTestId('ViroPolygon').parent

		expectVector(modelNode()?.props.position, [
			0,
			(FLOATING[1] + target[1]) / 2,
			(FLOATING[2] + target[2]) / 2,
		])
		expect(ring?.props).toMatchObject({ visible: true })
		expectVector(ring?.props.position, [0, 0.002, -2])
		expect(quad(false)?.parent?.props.position).toEqual(FLOOR_POINT)
		expect(onPlaced).not.toHaveBeenCalled()

		// Steady: it lands there.
		await act(async () => jest.advanceTimersByTime(500))
		expect(onPlaced).toHaveBeenCalledTimes(1)
		expect(modelNode()?.props.position).toEqual(target)
		// Raised once, by its node.
		expect(model().props.position).toBeUndefined()
		expect(quad(false)?.parent?.props).toMatchObject({
			position: FLOOR_POINT,
			visible: true,
		})
		expectShadows(altitude)

		// "Colocar de nuevo": it floats ahead again, not raised.
		await rerender(scene({ ...props, resetKey: 1 }))
		await hitTest([])
		expectVector(modelNode()?.props.position, FLOATING)
	},
)
