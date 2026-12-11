import { expect, test } from '@jest/globals'

import {
	getPackStatus,
	subscribePack,
	syncPack,
	type PackFileStatus,
} from '@/services/packSync'

import {
	makePackedCard,
	seedPackUser,
	servePack,
} from '../../../test-utils/pack'
import { server } from '../../../test-utils/server'

// The pack screen redraws only the rows whose files moved: a file that
// didn't change keeps its status object from one update to the next.
test('a file that is already downloaded keeps its status object', async () => {
	await seedPackUser(7)

	const first = await makePackedCard(1)
	const second = await makePackedCard(2, { owned: false })
	const pack = servePack([first, second])
	const seen: PackFileStatus[] = []

	server.use(...pack.handlers)

	const unsubscribe = subscribePack(() => {
		const file = getPackStatus().files.find((item) => item.id === first.file.id)

		if (file?.state === 'done') seen.push(file)
	})

	await syncPack({ userTriggered: true })
	unsubscribe()

	// Card 2's download and the end of the sync came after card 1 was done.
	expect(seen.length).toBeGreaterThan(1)
	expect(new Set(seen).size).toBe(1)
})
