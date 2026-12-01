import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import { Directory, File, Paths } from 'expo-file-system'

import StorageSettingsScreen from '@/app/settings/storage'
import { getCellularUpdates, setCellularUpdates } from '@/services/pack'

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

const KB = 1024

function seed(dir: Directory, name: string, bytes: number) {
	dir.create()
	const file = new File(dir, name)

	file.write(new Uint8Array(bytes))

	return file
}

test('shows what the folders take and frees only the temporary files', async () => {
	const pack = seed(new Directory(Paths.document, 'packs'), 'a.bin', 300 * KB)
	const copy = seed(
		new Directory(Paths.document, 'cards', '7'),
		'm.glb',
		100 * KB,
	)
	const viro = seed(Paths.cache, 'Viro123tmp', 200 * KB)
	const font = seed(Paths.cache, 'ExponentAsset-abc.ttf', 50 * KB)
	const images = seed(new Directory(Paths.cache, 'image_cache'), 'i.0', 40 * KB)
	const tiles = seed(Paths.document, 'mbgl-offline.db', 60 * KB)

	await renderWithProviders(<StorageSettingsScreen />)

	// The pack and the decrypted copies; Viro, images and map tiles, not fonts.
	expect(screen.getByText('400 KB · tus tarjetas ganadas')).toBeTruthy()
	expect(
		screen.getByText('300 KB · se vuelven a crear al usar la app'),
	).toBeTruthy()
	expect(screen.getByText('ZooApp usa 700 KB')).toBeTruthy()

	await fireEvent.press(screen.getByText('Liberar archivos temporales'))

	expect(await screen.findByText('Espacio liberado')).toBeTruthy()
	expect(
		screen.getByText('0 KB · se vuelven a crear al usar la app'),
	).toBeTruthy()
	expect([viro, images, tiles].map((file) => file.exists)).toEqual([
		false,
		false,
		false,
	])
	expect([pack, copy, font].map((file) => file.exists)).toEqual([
		true,
		true,
		true,
	])
})

test('the mobile data switch is the pack screen setting', async () => {
	await setCellularUpdates(true)
	await renderWithProviders(<StorageSettingsScreen />)

	const toggle = await screen.findByRole('switch', {
		name: /Usar datos móviles para actualizar/,
	})
	expect(toggle.props.accessibilityState.checked).toBe(true)

	await fireEvent(toggle, 'valueChange', false)

	expect(await getCellularUpdates()).toBe(false)
})

test('the ZooDeck pack row opens its own screen', async () => {
	await renderWithProviders(<StorageSettingsScreen />)

	await fireEvent.press(screen.getByLabelText(/^Paquete ZooDeck,/))

	expect(routerSpies.push).toHaveBeenCalledWith('/deck/offline')
})
