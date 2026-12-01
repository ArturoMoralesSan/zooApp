import { expect, test } from '@jest/globals'

import { SpeciesCard } from '@/components/species/SpeciesCard'
import type { Species } from '@/types/species'

import { EXPO_IMAGE, hostsOfType } from '../../../test-utils/hosts'
import { renderWithProviders } from '../../../test-utils/render'

const species = (overrides: Partial<Species> = {}): Species => ({
	id: 1,
	common_name: 'Lobo gris',
	scientific_name: 'Canis lupus',
	slug: 'lobo-gris',
	description: null,
	category: null,
	image: 'https://example.test/lobo.webp',
	...overrides,
})

test('crops the photo around the species focal point', async () => {
	await renderWithProviders(
		<SpeciesCard
			species={species({ image_focal: { x: 0.7, y: 0.15 } })}
			onPress={() => {}}
		/>,
	)
	const [image] = hostsOfType(EXPO_IMAGE)

	expect(image.props.contentFit).toBe('cover')
	expect(image.props.contentPosition).toEqual({ left: '70%', top: '15%' })
})

test('centres the photo without a focal point', async () => {
	await renderWithProviders(
		<SpeciesCard species={species({ image_focal: null })} onPress={() => {}} />,
	)

	expect(hostsOfType(EXPO_IMAGE)[0].props.contentPosition).toEqual({
		left: '50%',
		top: '50%',
	})
})
