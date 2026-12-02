import { afterAll, beforeAll, expect, jest, test } from '@jest/globals'

type DebugModule = typeof import('@/utils/zoodeckDebug')

// __DEV__ is typed as a constant; the test flips it to load a release build.
const dev = globalThis as unknown as { __DEV__: boolean }
let flags: DebugModule

// The flags are read when zoodeckDebug loads, so the release build and the
// env values are set before loading it.
beforeAll(() => {
	dev.__DEV__ = false
	process.env.EXPO_PUBLIC_ZOODECK_QUIZ_DEBUG = '1'
	process.env.EXPO_PUBLIC_ZOODECK_VISIT_CHECKS = '0'
	process.env.EXPO_PUBLIC_ZOODECK_FORCE_360 = '1'
	process.env.EXPO_PUBLIC_ZOODECK_NOAR_SUPPORT = '1'
	process.env.EXPO_PUBLIC_ZOODECK_NO_GYRO = '1'
	flags = jest.requireActual<DebugModule>('@/utils/zoodeckDebug')
})

afterAll(() => {
	dev.__DEV__ = true
})

// A stray debug value in an env file must never reach a store build.
test('a release build ignores every debug flag', () => {
	expect(flags.ZOODECK_QUIZ_DEBUG).toBe(false)
	expect(flags.ZOODECK_VISIT_CHECKS).toBe(true)
	expect(flags.ZOODECK_FORCE_360).toBe(false)
	expect(flags.ZOODECK_NO_AR).toBe(false)
	expect(flags.ZOODECK_NO_GYRO).toBe(false)
})
