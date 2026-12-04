import { expect, jest, test } from '@jest/globals'
import { act, fireEvent, screen } from '@testing-library/react-native'
import type { ComponentType } from 'react'

import { CardViewerFrame } from '@/components/deck/CardViewerFrame'

import { sceneWorld } from '../../../test-utils/ar'
import { makeOwnedCard } from '../../../test-utils/factories'
import { renderWithProviders } from '../../../test-utils/render'

jest.mock('@reactvision/react-viro', () => {
	const { createElement } = jest.requireActual<typeof import('react')>('react')
	const ar = jest.requireActual<typeof import('../../../test-utils/ar')>(
		'../../../test-utils/ar',
	)

	return {
		...ar.viroMock,
		...ar.viroSceneStubs,
		// Renders its scene, like the native one.
		Viro3DSceneNavigator: ({
			initialScene,
			viroAppProps,
		}: {
			initialScene: {
				scene: ComponentType<{ sceneNavigator: { viroAppProps: object } }>
			}
			viroAppProps: object
		}) =>
			createElement(initialScene.scene, { sceneNavigator: { viroAppProps } }),
	}
})

// Where the 3D view puts the model of a card at that altitude.
async function modelPosition(altitude: number | undefined) {
	sceneWorld.box = { minX: -0.5, maxX: 0.5, minY: 0, maxY: 2, minZ: 0, maxZ: 1 }

	const view = await renderWithProviders(
		<CardViewerFrame
			card={makeOwnedCard({
				model_url: 'https://example.test/aguila.glb',
				model_altitude: altitude,
			})}
			mode='model'
			playing
			onModelTap={jest.fn()}
			overlayTop={0}
			overlayBottom={0}
		/>,
	)

	await fireEvent(screen.getByHintText(/./), 'layout', {
		nativeEvent: { layout: { width: 400, height: 800 } },
	})

	const model = await screen.findByTestId('Viro3DObject', {}, { timeout: 4000 })

	await act(async () => model.props.onLoadEnd())

	const { position, scale } = screen.getByTestId('Viro3DObject').props
	const node = screen.getByTestId('Viro3DObject').parent?.props.position

	await view.unmount()

	return { position, scale, node }
}

test('the 3D card view centres a flying animal like any other', async () => {
	const grounded = await modelPosition(undefined)

	// Centred: lowered by half its height.
	expect(grounded.position[1]).toBeCloseTo(-grounded.scale[1])
	expect(await modelPosition(2.5)).toEqual(grounded)
}, 15000)
