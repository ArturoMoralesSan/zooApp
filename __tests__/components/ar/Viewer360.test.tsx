import { expect, jest, test } from '@jest/globals'
import { act, render, screen } from '@testing-library/react-native'
import {
	PanResponder,
	type PanResponderCallbacks,
	type PanResponderGestureState,
} from 'react-native'

import { Viewer360 } from '@/components/ar/Viewer360'
import { YAW_PER_PX } from '@/components/deck/CardViewerFrame'
import {
	Viewer360Scene,
	type Viewer360SceneProps,
} from '@/components/ar/Viewer360Scene'
import { GRAPHICS_PRESETS } from '@/utils/settings'
import { shadowCameraFrom } from '@/utils/shadow'
import type { Vec3 } from '@/utils/view360'

import { sceneWorld } from '../../../test-utils/ar'

// The view relocks the screen's orientation through the navigation.
jest.mock('expo-router', () => ({
	useNavigation: () => ({ setOptions: () => {} }),
}))

// A phone with a gyroscope.
jest.mock('expo-device', () => ({ hasPlatformFeatureAsync: async () => true }))

type SceneProps = {
	altitude: number
	yaw: number
	fixedCamera: boolean
	scenario: boolean
	liveShadow: boolean
	onReady: () => void
	onTrackingStuck: () => void
}

// The yaw each render hands the scene.
const mockSceneYaws: number[] = []
// The navigator's mounts, whether one is mounted, and its latest props.
const mockNavigator = {
	mounts: 0,
	mounted: false,
	props: null as SceneProps | null,
	shadowsEnabled: undefined as boolean | undefined,
	// Which navigator: the gyroscope's or the plain 3D one.
	kind: null as 'vr' | '3d' | null,
}

jest.mock('@reactvision/react-viro', () => {
	const { useEffect } = jest.requireActual<typeof import('react')>('react')

	const navigator = (kind: 'vr' | '3d') =>
		function Navigator({
			viroAppProps,
			shadowsEnabled,
		}: {
			viroAppProps: SceneProps
			shadowsEnabled?: boolean
		}) {
			mockSceneYaws.push(viroAppProps.yaw)
			mockNavigator.props = viroAppProps
			mockNavigator.shadowsEnabled = shadowsEnabled
			mockNavigator.kind = kind

			useEffect(() => {
				mockNavigator.mounts += 1
				mockNavigator.mounted = true

				return () => {
					mockNavigator.mounted = false
				}
			}, [])

			return null
		}

	return {
		...jest.requireActual<typeof import('../../../test-utils/ar')>(
			'../../../test-utils/ar',
		).viroSceneStubs,
		// Viewer360Scene registers its materials on import.
		ViroMaterials: { createMaterials: () => {} },
		ViroVRSceneNavigator: navigator('vr'),
		Viro3DSceneNavigator: navigator('3d'),
	}
})

test('a drag keeps its turn when the release resets the gesture', async () => {
	const create = jest.spyOn(PanResponder, 'create')
	await render(
		<Viewer360
			modelUrl='https://example.test/mapache.glb'
			altitude={0}
			graphics={GRAPHICS_PRESETS.high}
			onModelLoaded={jest.fn()}
			onModelError={jest.fn()}
		/>,
	)
	const handlers = create.mock.calls[0][0] as PanResponderCallbacks
	const event = {} as Parameters<
		NonNullable<PanResponderCallbacks['onPanResponderMove']>
	>[0]
	// PanResponder passes the same object to every callback and zeroes it
	// right after the release, often before React runs the queued updates.
	const gesture = { dx: 0, dy: 0 } as PanResponderGestureState

	await act(async () => {
		handlers.onPanResponderGrant?.(event, gesture)
		gesture.dx = 120
		handlers.onPanResponderMove?.(event, gesture)
		handlers.onPanResponderRelease?.(event, gesture)
		gesture.dx = 0
	})

	expect(mockSceneYaws.at(-1)).toBe(120 * YAW_PER_PX)
})

test('stuck head tracking creates the view again twice, then fixes the camera', async () => {
	jest.useFakeTimers()
	const onFixedCameraChange = jest.fn()
	mockNavigator.mounts = 0
	await render(
		<Viewer360
			modelUrl='https://example.test/mapache.glb'
			altitude={0}
			graphics={GRAPHICS_PRESETS.high}
			onModelLoaded={jest.fn()}
			onModelError={jest.fn()}
			onFixedCameraChange={onFixedCameraChange}
		/>,
	)
	expect(mockNavigator.mounts).toBe(1)

	for (const mounts of [2, 3]) {
		await act(async () => mockNavigator.props?.onTrackingStuck())
		// Released first: a new Viro view can't start while one closes.
		expect(mockNavigator.mounted).toBe(false)

		await act(async () => jest.advanceTimersByTime(1000))
		expect(mockNavigator.mounted).toBe(true)
		expect(mockNavigator.mounts).toBe(mounts)
		expect(mockNavigator.kind).toBe('vr')
	}

	expect(onFixedCameraChange).toHaveBeenLastCalledWith(false)

	// A third report gives up on the gyroscope: released first as well.
	await act(async () => mockNavigator.props?.onTrackingStuck())
	expect(mockNavigator.mounted).toBe(false)
	await act(async () => jest.advanceTimersByTime(1000))
	expect(mockNavigator.mounted).toBe(true)
	expect(mockNavigator.kind).toBe('3d')
	expect(mockNavigator.props?.fixedCamera).toBe(true)
	expect(onFixedCameraChange).toHaveBeenLastCalledWith(true)

	jest.useRealTimers()
})

test('the graphics level reaches the scene and the navigator', async () => {
	const { rerender } = await render(
		<Viewer360
			modelUrl='https://example.test/mapache.glb'
			altitude={0}
			graphics={GRAPHICS_PRESETS.high}
			onModelLoaded={jest.fn()}
			onModelError={jest.fn()}
		/>,
	)

	expect(mockNavigator.props).toMatchObject({
		scenario: true,
		liveShadow: true,
	})
	expect(mockNavigator.shadowsEnabled).toBe(true)

	// Ahorro: no savanna, no live shadow, no shadow pass.
	await rerender(
		<Viewer360
			modelUrl='https://example.test/mapache.glb'
			altitude={0}
			graphics={GRAPHICS_PRESETS.saver}
			onModelLoaded={jest.fn()}
			onModelError={jest.fn()}
		/>,
	)

	expect(mockNavigator.props).toMatchObject({
		scenario: false,
		liveShadow: false,
	})
	expect(mockNavigator.shadowsEnabled).toBe(false)
})

test('a cover hides the view until the scene is ready, then fades out', async () => {
	jest.useFakeTimers()
	const onCoverChange = jest.fn()
	await render(
		<Viewer360
			modelUrl='https://example.test/mapache.glb'
			altitude={0}
			graphics={GRAPHICS_PRESETS.high}
			onModelLoaded={jest.fn()}
			onModelError={jest.fn()}
			onCoverChange={onCoverChange}
		/>,
	)
	const cover = 'Cargando la vista 360°'

	await act(async () => jest.advanceTimersByTime(5000))
	expect(screen.getByLabelText(cover)).toBeOnTheScreen()

	await act(async () => mockNavigator.props?.onReady())
	// Still covered while it waits and fades.
	expect(onCoverChange).toHaveBeenLastCalledWith(true)
	await act(async () => jest.advanceTimersByTime(1000))
	expect(screen.queryByLabelText(cover)).toBeNull()
	expect(onCoverChange).toHaveBeenLastCalledWith(false)

	// A restart covers the new view again until it's ready.
	await act(async () => mockNavigator.props?.onTrackingStuck())
	expect(screen.getByLabelText(cover)).toBeOnTheScreen()
	expect(onCoverChange).toHaveBeenLastCalledWith(true)

	// Never for good: a phone lying flat never places the animal. The time
	// counts from the new view, not from the first one.
	await act(async () => jest.advanceTimersByTime(1000))
	await act(async () => jest.advanceTimersByTime(19000))
	expect(screen.getByLabelText(cover)).toBeOnTheScreen()
	await act(async () => jest.advanceTimersByTime(20000))
	await act(async () => jest.advanceTimersByTime(1000))
	expect(screen.queryByLabelText(cover)).toBeNull()

	jest.useRealTimers()
})

test('the altitude reaches the scene', async () => {
	await render(
		<Viewer360
			modelUrl='https://example.test/aguila.glb'
			altitude={2.5}
			graphics={GRAPHICS_PRESETS.high}
			onModelLoaded={jest.fn()}
			onModelError={jest.fn()}
		/>,
	)

	expect(mockNavigator.props).toMatchObject({ altitude: 2.5 })
})

const SUN: Vec3 = [-0.543, -0.528, -0.653]

// The scene itself, with a bird 1 m wide and 0.5 m tall, once it's placed
// ahead (-Z).
async function placeInScene(altitude: number, fixedCamera: boolean) {
	jest.useFakeTimers()
	sceneWorld.box = {
		minX: -0.5,
		maxX: 0.5,
		minY: 0,
		maxY: 0.5,
		minZ: -0.2,
		maxZ: 0.2,
	}

	const props: Viewer360SceneProps = {
		modelUrl: 'https://example.test/aguila.glb',
		altitude,
		yaw: 0,
		centerKey: 0,
		fixedCamera,
		scenario: true,
		liveShadow: true,
		onModelLoaded: jest.fn(),
		onModelError: jest.fn(),
		onReady: jest.fn(),
		onTrackingStuck: jest.fn(),
	}

	const view = await render(
		<Viewer360Scene sceneNavigator={{ viroAppProps: props }} />,
	)
	const objects = () => screen.getAllByTestId('Viro3DObject')

	// The savanna comes first, then the animal.
	await act(async () => objects()[1].props.onLoadEnd())
	await act(async () => jest.advanceTimersByTime(300))
	jest.useRealTimers()

	const [savanna, animal] = objects()
	const blob = screen.getByTestId('ViroQuad')
	const sun = screen.getByTestId('ViroDirectionalLight')

	expect(animal.props.visible).toBe(true)

	const result = {
		// Where it stands on the ground, and the animal and blob over it.
		spot: animal.parent?.props.position as Vec3,
		animal: animal.props.position as Vec3,
		blobSpot: blob.parent?.props.position as Vec3,
		blob: blob.props.position as Vec3,
		savanna: savanna.props.position as Vec3,
		sun: sun.props.shadowOrthographicPosition as Vec3,
		box: sun.props.shadowOrthographicSize as number,
	}

	await view.unmount()

	return result
}

const expectVector = (actual: Vec3, expected: Vec3) =>
	expected.forEach((value, i) => expect(actual[i]).toBeCloseTo(value))

test.each([
	['the gyroscope', false, 1.4],
	['the fixed camera', true, 0.7],
])(
	'with %s an animal on the ground stands as it always has',
	async (_, fixed, eyes) => {
		const scene = await placeInScene(0, fixed)

		expect(scene.spot).toEqual([0, -eyes, -2.5])
		expect(scene.animal).toEqual([0, 0, 0])
		expectVector(scene.sun, shadowCameraFrom([0, -eyes, -2.5], SUN))
		expect(scene.box).toBe(3)
	},
)

test.each([
	// altitude, fixed camera, eye height, altitude shown, distance
	[3, false, 1.4, 3, 1.7 * 2.1],
	[5, false, 1.4, 5, 6],
	[1.5, true, 0.7, 1.5, 3.2],
	// Limited: the fixed camera can't look up at it.
	[5, true, 0.7, 6 / 2.3 + 0.2, 6],
])(
	'at %s m (fixed camera: %s) only the animal and its shadow camera rise',
	async (altitude, fixed, eyes, shown, distance) => {
		const scene = await placeInScene(altitude, fixed)

		expectVector(scene.spot, [0, -eyes, -distance])
		expectVector(scene.animal, [0, shown, 0])
		expectVector(scene.blobSpot, [0, -eyes, -distance])
		expect(scene.blob[1]).toBeLessThan(0.01)
		expect(scene.savanna).toEqual([0, -eyes, 0])
		expectVector(scene.sun, shadowCameraFrom([0, shown - eyes, -distance], SUN))
		// The box still only fits the animal.
		expect(scene.box).toBe(3)
	},
)
