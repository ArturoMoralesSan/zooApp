import { expect, jest, test } from '@jest/globals'
import { act, render, screen } from '@testing-library/react-native'
import {
	PanResponder,
	type PanResponderCallbacks,
	type PanResponderGestureState,
} from 'react-native'

import { Viewer360 } from '@/components/ar/Viewer360'
import { YAW_PER_PX } from '@/components/deck/CardViewerFrame'
import { GRAPHICS_PRESETS } from '@/utils/settings'

// The view relocks the screen's orientation through the navigation.
jest.mock('expo-router', () => ({
	useNavigation: () => ({ setOptions: () => {} }),
}))

// A phone with a gyroscope.
jest.mock('expo-device', () => ({ hasPlatformFeatureAsync: async () => true }))

type SceneProps = {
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
