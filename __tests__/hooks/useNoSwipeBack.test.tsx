import { expect, jest, test } from '@jest/globals'
import { renderHook } from '@testing-library/react-native'

import { useNoSwipeBack } from '@/hooks/useNoSwipeBack'

type Options = { gestureEnabled: boolean }

const mockParent = { setOptions: jest.fn<(options: Options) => void>() }
const mockScreen = {
	setOptions: jest.fn<(options: Options) => void>(),
	getParent: () => mockParent,
}

jest.mock('expo-router', () => ({ useNavigation: () => mockScreen }))

test('turns the swipe off on the mockScreen and its mockParent while mounted', async () => {
	const { unmount } = await renderHook(() => useNoSwipeBack())

	expect(mockScreen.setOptions).toHaveBeenLastCalledWith({
		gestureEnabled: false,
	})
	expect(mockParent.setOptions).toHaveBeenLastCalledWith({
		gestureEnabled: false,
	})

	await unmount()

	expect(mockScreen.setOptions).toHaveBeenLastCalledWith({
		gestureEnabled: true,
	})
	expect(mockParent.setOptions).toHaveBeenLastCalledWith({
		gestureEnabled: true,
	})
})
