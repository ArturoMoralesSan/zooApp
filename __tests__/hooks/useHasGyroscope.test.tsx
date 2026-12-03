import { beforeEach, expect, jest, test } from '@jest/globals'
import { renderHook, waitFor } from '@testing-library/react-native'
import { Platform } from 'react-native'

const mockHasFeature = jest.fn<(feature: string) => Promise<boolean>>()

jest.mock('expo-device', () => ({
	hasPlatformFeatureAsync: (feature: string) => mockHasFeature(feature),
}))

import { useHasGyroscope } from '@/hooks/useHasGyroscope'

beforeEach(() => {
	jest.replaceProperty(Platform, 'OS', 'android')
})

// One scenario: the answer is kept in the module.
test('asks Android once whether the phone has a gyroscope', async () => {
	mockHasFeature.mockResolvedValue(false)

	const first = await renderHook(() => useHasGyroscope())
	await waitFor(() => expect(first.result.current).toBe(false))
	expect(mockHasFeature).toHaveBeenCalledWith(
		'android.hardware.sensor.gyroscope',
	)

	const second = await renderHook(() => useHasGyroscope())
	await waitFor(() => expect(second.result.current).toBe(false))
	expect(mockHasFeature).toHaveBeenCalledTimes(1)
})
