import { beforeAll, expect, jest, test } from '@jest/globals'
import { renderHook, waitFor } from '@testing-library/react-native'

const mockHasFeature = jest.fn(async () => true)

jest.mock('expo-device', () => ({
	hasPlatformFeatureAsync: () => mockHasFeature(),
}))

type GyroscopeModule = typeof import('@/hooks/useHasGyroscope')

let useHasGyroscope: GyroscopeModule['useHasGyroscope']

// The flag is read when zoodeckDebug loads, so it's set before loading.
beforeAll(() => {
	process.env.EXPO_PUBLIC_ZOODECK_NO_GYRO = '1'
	;({ useHasGyroscope } = jest.requireActual<GyroscopeModule>(
		'@/hooks/useHasGyroscope',
	))
})

// Dev only (EXPO_PUBLIC_ZOODECK_NO_GYRO=1).
test('the dev flag answers like a phone without a gyroscope', async () => {
	const { result } = await renderHook(() => useHasGyroscope())

	await waitFor(() => expect(result.current).toBe(false))
	expect(mockHasFeature).not.toHaveBeenCalled()
})
