import { expect, test } from '@jest/globals'
import { waitFor } from '@testing-library/react-native'

import { CardThumbnail } from '@/components/deck/CardThumbnail'

import { makeOwnedCard } from '../../../test-utils/factories'
import { EXPO_IMAGE, hostsOfType } from '../../../test-utils/hosts'
import { renderWithProviders } from '../../../test-utils/render'

const URL = 'https://example.test/lobo.webp'

async function findImage() {
	await waitFor(() => expect(hostsOfType(EXPO_IMAGE)).toHaveLength(1))

	return hostsOfType(EXPO_IMAGE)[0]
}

test('crops the thumbnail around its focal point', async () => {
	await renderWithProviders(
		<CardThumbnail
			card={makeOwnedCard({
				thumbnail_image: URL,
				thumbnail_focal: { x: 0.25, y: 0.8 },
			})}
			className='h-12 w-10'
		/>,
	)
	const image = await findImage()

	expect(image.props.source).toEqual([{ uri: URL }])
	expect(image.props.contentFit).toBe('cover')
	expect(image.props.contentPosition).toEqual({ left: '25%', top: '80%' })
})

test('centres the thumbnail without a focal point', async () => {
	await renderWithProviders(
		<CardThumbnail card={makeOwnedCard({ thumbnail_image: URL })} />,
	)
	const image = await findImage()

	expect(image.props.contentPosition).toEqual({ left: '50%', top: '50%' })
})

test('shows the Hoja block when the card has no thumbnail', async () => {
	await renderWithProviders(<CardThumbnail card={makeOwnedCard()} />)

	expect(hostsOfType(EXPO_IMAGE)).toHaveLength(0)
})
