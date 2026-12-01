import { describe, expect, jest, test } from '@jest/globals'
import { screen } from '@testing-library/react-native'

import { DuelDialog } from '@/components/duel/DuelDialog'

import { EXPO_IMAGE, hostsOfType } from '../../../test-utils/hosts'
import { renderWithProviders } from '../../../test-utils/render'

jest.mock(
	'react-native-safe-area-context',
	() =>
		jest.requireActual<{ default: object }>(
			'react-native-safe-area-context/jest/mock',
		).default,
)

const URL = 'https://example.test/lobo.webp'

function renderDialog(props: Partial<Parameters<typeof DuelDialog>[0]>) {
	return renderWithProviders(
		<DuelDialog
			visible
			image={URL}
			title='Lobo gris'
			primary={{ title: 'Aceptar', onPress: () => {} }}
			{...props}
		/>,
	)
}

describe.each(['illustration', 'card'] as const)('%s look', (imageLook) => {
	test('without a position, shows the whole image', async () => {
		await renderDialog({ imageLook })
		await screen.findByText('Lobo gris')

		expect(hostsOfType(EXPO_IMAGE)).toHaveLength(0)
		expect(hostsOfType('Image')[0].props.resizeMode).toBe('contain')
	})

	test('with a position, crops around it', async () => {
		await renderDialog({
			imageLook,
			imagePosition: { left: '30%', top: '60%' },
		})
		await screen.findByText('Lobo gris')

		const [image] = hostsOfType(EXPO_IMAGE)

		expect(image.props.source).toEqual([{ uri: URL }])
		expect(image.props.contentFit).toBe('cover')
		expect(image.props.contentPosition).toEqual({ left: '30%', top: '60%' })
	})
})
