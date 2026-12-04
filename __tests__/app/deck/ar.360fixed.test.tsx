import { expect, jest, test } from '@jest/globals'
import { screen } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'

import CardArScreen from '@/app/deck/ar/[id]'

import { arcoreState, viroMock } from '../../../test-utils/ar'
import { makeOwnedCard } from '../../../test-utils/factories'
import { serveCards } from '../../../test-utils/pack'
import { renderWithProviders } from '../../../test-utils/render'
import { searchParams } from '../../../test-utils/router'
import { server } from '../../../test-utils/server'

jest.mock(
	'expo-router',
	() =>
		jest.requireActual<typeof import('../../../test-utils/router')>(
			'../../../test-utils/router',
		).expoRouterMock,
)
jest.mock(
	'react-native-safe-area-context',
	() =>
		jest.requireActual<{ default: object }>(
			'react-native-safe-area-context/jest/mock',
		).default,
)
jest.mock('@reactvision/react-viro', () => {
	const ar = jest.requireActual<typeof import('../../../test-utils/ar')>(
		'../../../test-utils/ar',
	)

	return { ...ar.viroMock, ViroARSceneNavigator: ar.ViroARSceneNavigatorStub }
})
jest.mock(
	'expo-camera',
	() =>
		jest.requireActual<typeof import('../../../test-utils/ar')>(
			'../../../test-utils/ar',
		).expoCameraMock,
)
// The 360° view of a phone without a gyroscope: the animal loads right away.
const mockAltitude360 = jest.fn()

jest.mock('@/components/ar/Viewer360', () => {
	const { useEffect } = jest.requireActual<typeof import('react')>('react')

	return {
		// Loaded, and its loading cover already faded out.
		Viewer360: ({
			altitude,
			onModelLoaded,
			onCoverChange,
			onFixedCameraChange,
		}: {
			altitude: number
			onModelLoaded: () => void
			onCoverChange?: (covered: boolean) => void
			onFixedCameraChange?: (fixed: boolean) => void
		}) => {
			mockAltitude360(altitude)
			useEffect(() => {
				onModelLoaded()
				onCoverChange?.(false)
				onFixedCameraChange?.(true)
			}, [onModelLoaded, onCoverChange, onFixedCameraChange])

			return null
		},
	}
})
// Native modules the photo service loads.
jest.mock('react-native-view-shot', () => ({ captureRef: jest.fn() }))
jest.mock('expo-media-library', () => ({}))
jest.mock('expo-sharing', () => ({}))

// One scenario: services/cards and useArAvailability keep state in the module.
test('with a fixed camera only the drag is explained, with nothing to recenter', async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	viroMock.isARSupportedOnDevice.mockRejectedValue(arcoreState('UNSUPPORTED'))
	server.use(
		serveCards([
			makeOwnedCard({
				id: 5,
				name: 'Mapache',
				model_url: 'https://example.test/mapache.glb',
				model_altitude: 2.5,
			}),
		]),
	)
	searchParams.mockReturnValue({ id: '5', mode: 'model' })

	await renderWithProviders(<CardArScreen />)

	expect(
		await screen.findByText(/Vista 360°: arrastra para girar a Mapache\./),
	).toBeTruthy()
	expect(mockAltitude360).toHaveBeenLastCalledWith(2.5)
	expect(screen.queryByText(/mueve el teléfono/)).toBeNull()
	expect(screen.queryByLabelText('Centrar vista')).toBeNull()
})
