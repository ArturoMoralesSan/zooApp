import { expect, test } from '@jest/globals'

import { redirectSystemPath } from '@/app/+native-intent'

test('the browser sign-in return link never opens a screen', () => {
	expect(
		redirectSystemPath({
			path: 'zooapp://social-auth?code=abc',
			initial: false,
		}),
	).toBe('')
	expect(
		redirectSystemPath({
			path: 'zooapp://login?passwordReset=1',
			initial: false,
		}),
	).toBe('zooapp://login?passwordReset=1')
})
