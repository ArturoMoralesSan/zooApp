import { beforeEach, expect, jest, test } from '@jest/globals'
import { render } from '@testing-library/react-native'

import { ArLights, DEFAULT_LIGHT_DIRECTION } from '@/components/ar/ArLights'
import { raised } from '@/utils/arPlacement'
import { shadowBox, shadowCameraFrom } from '@/utils/shadow'
import type { Vec3 } from '@/utils/view360'

const mockSun = jest.fn()

jest.mock('@reactvision/react-viro', () => ({
	ViroAmbientLight: () => null,
	ViroDirectionalLight: (props: unknown) => {
		mockSun(props)

		return null
	},
}))

beforeEach(() => {
	mockSun.mockClear()
})

const lights = (
	liveShadow: boolean,
	animal: { target: Vec3; size: number } | null,
) => (
	<ArLights
		daylight
		direction={DEFAULT_LIGHT_DIRECTION}
		liveShadow={liveShadow}
		animal={animal}
	/>
)

test('casts from the start, away from the scene until the animal is placed', async () => {
	const { rerender } = await render(lights(true, null))

	// Turning it on at placement freezes the phone (issue #72).
	expect(mockSun).toHaveBeenLastCalledWith(
		expect.objectContaining({ castsShadow: true }),
	)
	const parked = mockSun.mock.lastCall?.[0] as {
		shadowOrthographicPosition: Vec3
	}

	expect(parked.shadowOrthographicPosition[1]).toBeLessThan(-900)

	const target: Vec3 = [1, -1.4, -2]

	await rerender(lights(true, { target, size: 2 }))

	expect(mockSun).toHaveBeenLastCalledWith(
		expect.objectContaining({
			castsShadow: true,
			shadowOrthographicPosition: shadowCameraFrom(
				target,
				DEFAULT_LIGHT_DIRECTION,
			),
			shadowOrthographicSize: shadowBox(2),
		}),
	)
})

test('never casts when the level has no live shadow', async () => {
	await render(lights(false, { target: [0, 0, -2], size: 2 }))

	expect(mockSun).toHaveBeenLastCalledWith(
		expect.objectContaining({ castsShadow: false }),
	)
})

test('the shadow camera rises with a flying animal', async () => {
	const { rerender } = await render(
		lights(true, { target: [1, -1.4, -2], size: 1 }),
	)
	const position = () =>
		(mockSun.mock.lastCall?.[0] as { shadowOrthographicPosition: Vec3 })
			.shadowOrthographicPosition
	const [x, y, z] = position()

	await rerender(lights(true, { target: raised([1, -1.4, -2], 2.5), size: 1 }))

	expect(position()[0]).toBeCloseTo(x)
	expect(position()[1]).toBeCloseTo(y + 2.5)
	expect(position()[2]).toBeCloseTo(z)
})
