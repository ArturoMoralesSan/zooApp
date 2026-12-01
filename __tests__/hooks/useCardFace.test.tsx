import { expect, test } from '@jest/globals'
import { waitFor } from '@testing-library/react-native'

import { useCardFace } from '@/hooks/useCardAsset'

import { makeOwnedCard } from '../../test-utils/factories'
import { renderHookWithProviders } from '../../test-utils/render'

const THUMB = 'https://example.test/lobo-thumb.webp'
const FACE = 'https://example.test/lobo-card.webp'

test('a real card image has no crop position', async () => {
	const card = makeOwnedCard({
		thumbnail_image: THUMB,
		thumbnail_focal: { x: 0.2, y: 0.3 },
		card_image_url: FACE,
	})
	const { result } = await renderHookWithProviders(() => useCardFace(card))

	await waitFor(() => expect(result.current.loading).toBe(false))
	expect(result.current.uri).toBe(FACE)
	expect(result.current.isThumbnail).toBe(false)
	expect(result.current.position).toBeUndefined()
})

test('the thumbnail fallback carries its focal point', async () => {
	const card = makeOwnedCard({
		thumbnail_image: THUMB,
		thumbnail_focal: { x: 0.2, y: 0.3 },
	})
	const { result } = await renderHookWithProviders(() => useCardFace(card))

	await waitFor(() => expect(result.current.loading).toBe(false))
	expect(result.current.uri).toBe(THUMB)
	expect(result.current.isThumbnail).toBe(true)
	expect(result.current.position).toEqual({ left: '20%', top: '30%' })
})

test('the thumbnail fallback without a focal point is centred', async () => {
	const card = makeOwnedCard({ thumbnail_image: THUMB })
	const { result } = await renderHookWithProviders(() => useCardFace(card))

	await waitFor(() => expect(result.current.loading).toBe(false))
	expect(result.current.position).toBe('center')
})
