import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import { Dimensions } from 'react-native'

import { SpeciesImageViewer } from '@/components/species/SpeciesImageViewer'
import type { SpeciesDetail, SpeciesImage } from '@/types/species'

import { renderWithProviders } from '../../../test-utils/render'

jest.mock(
	'react-native-safe-area-context',
	() =>
		jest.requireActual<{ default: object }>(
			'react-native-safe-area-context/jest/mock',
		).default,
)

const image = (id: number): SpeciesImage => ({
	id,
	type: 'gallery',
	url: `https://example.test/${id}.webp`,
	alt_text: `Foto ${id}`,
	sort_order: id,
})

const IMAGES = [image(1), image(2), image(3)]

const species = { common_name: 'Lobo gris' } as SpeciesDetail

function swipeTo(page: number) {
	const { width } = Dimensions.get('window')

	fireEvent(screen.getByTestId('species-image-pager'), 'momentumScrollEnd', {
		nativeEvent: { contentOffset: { x: page * width, y: 0 } },
	})
}

// One render: the viewer's Modal outlives a test's cleanup and hides the next.
test('swiping the photo selects the next or previous one', async () => {
	const onSelect = jest.fn()
	await renderWithProviders(
		<SpeciesImageViewer
			selectedImage={IMAGES[1]}
			images={IMAGES}
			species={species}
			onSelect={onSelect}
			onClose={() => {}}
		/>,
	)
	expect(await screen.findByText('2 de 3')).toBeTruthy()

	// Letting go on the same photo selects nothing.
	swipeTo(1)
	expect(onSelect).not.toHaveBeenCalled()

	swipeTo(2)
	expect(onSelect).toHaveBeenLastCalledWith(IMAGES[2])

	swipeTo(0)
	expect(onSelect).toHaveBeenLastCalledWith(IMAGES[0])
})
