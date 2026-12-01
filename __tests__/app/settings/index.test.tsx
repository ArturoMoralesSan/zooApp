import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'

import SettingsScreen from '@/app/settings'

import { viroMock } from '../../../test-utils/ar'
import { renderWithProviders } from '../../../test-utils/render'
import { routerSpies } from '../../../test-utils/router'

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
jest.mock(
	'@reactvision/react-viro',
	() =>
		jest.requireActual<typeof import('../../../test-utils/ar')>(
			'../../../test-utils/ar',
		).viroMock,
)
jest.mock(
	'expo-camera',
	() =>
		jest.requireActual<typeof import('../../../test-utils/ar')>(
			'../../../test-utils/ar',
		).expoCameraMock,
)

// One scenario: useArAvailability keeps ARCore's answer in the module.
test('the placement choice is saved and read back next time', async () => {
	viroMock.isARSupportedOnDevice.mockResolvedValue({ isARSupported: true })

	const first = await renderWithProviders(<SettingsScreen />)

	// On a surface by default; automatic is marked experimental.
	await fireEvent.press(
		await screen.findByLabelText('Colocación del animal, En una superficie'),
	)
	expect(await screen.findByText('Experimental')).toBeTruthy()
	// The badge is read out with the option, not only shown.
	await fireEvent.press(screen.getByLabelText(/^Automática, Experimental\./))

	expect(
		await screen.findByLabelText(
			'Colocación del animal, Automática · Experimental',
		),
	).toBeTruthy()
	expect(await SecureStore.getItemAsync('zooapp_pref_ar_placement')).toBe(
		'auto',
	)
	await first.unmount()

	// The screen closed and opened again: the choice is still there.
	await renderWithProviders(<SettingsScreen />)

	expect(
		await screen.findByLabelText(
			'Colocación del animal, Automática · Experimental',
		),
	).toBeTruthy()
})

test('cards open in AR until 360° is chosen, which is saved', async () => {
	await renderWithProviders(<SettingsScreen />)

	await fireEvent.press(
		await screen.findByLabelText(
			'Vista de las tarjetas, Realidad aumentada (AR)',
		),
	)
	await fireEvent.press(await screen.findByLabelText(/^Vista 360°\./))

	expect(
		await screen.findByLabelText('Vista de las tarjetas, Vista 360°'),
	).toBeTruthy()
	expect(await SecureStore.getItemAsync('zooapp_pref_animal_view')).toBe('360')
	// Duels keep their own choice.
	expect(screen.getByLabelText('Vista de los duelos, Vista 360°')).toBeTruthy()
	expect(await SecureStore.getItemAsync('zooapp_pref_duel_view')).toBeNull()
})

test('duels open in 360° until AR is chosen, which is saved', async () => {
	await renderWithProviders(<SettingsScreen />)

	await fireEvent.press(
		await screen.findByLabelText('Vista de los duelos, Vista 360°'),
	)
	await fireEvent.press(
		await screen.findByLabelText(/^Realidad aumentada \(AR\)\./),
	)

	expect(
		await screen.findByLabelText(
			'Vista de los duelos, Realidad aumentada (AR)',
		),
	).toBeTruthy()
	expect(await SecureStore.getItemAsync('zooapp_pref_duel_view')).toBe('ar')
	expect(await SecureStore.getItemAsync('zooapp_pref_animal_view')).toBeNull()
})

test('the graphics row shows the saved level and opens its screen', async () => {
	await SecureStore.setItemAsync('zooapp_pref_graphics', 'saver')
	await renderWithProviders(<SettingsScreen />)

	await fireEvent.press(await screen.findByLabelText('Calidad gráfica, Ahorro'))

	expect(routerSpies.push).toHaveBeenCalledWith('/settings/graphics')
})
