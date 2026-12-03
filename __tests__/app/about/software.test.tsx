import { beforeEach, expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import { Linking } from 'react-native'

import LibraryScreen from '@/app/about/library'
import LicensesScreen from '@/app/about/licenses'
import SoftwareScreen from '@/app/about/software'

import { serveCredits } from '../../../test-utils/credits'
import { serveCards } from '../../../test-utils/pack'
import { renderWithProviders } from '../../../test-utils/render'
import { routerSpies, searchParams } from '../../../test-utils/router'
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

beforeEach(() => {
	jest.clearAllMocks()
})

test('the Software tab opens the libraries of a licence', async () => {
	server.use(serveCredits(), serveCards([]))
	await renderWithProviders(<LicensesScreen />)

	await fireEvent.press(screen.getByText('Software'))
	await fireEvent.press(screen.getByText('MIT'))

	expect(routerSpies.push).toHaveBeenCalledWith({
		pathname: '/about/software',
		params: { license: 'MIT' },
	})
})

test('a licence lists its libraries, which open their text', async () => {
	searchParams.mockReturnValue({ license: 'Zlib' })
	await renderWithProviders(<SoftwareScreen />)

	expect(screen.getByText('1 librería')).toBeTruthy()
	await fireEvent.press(screen.getByText('Bullet Physics'))

	expect(routerSpies.push).toHaveBeenCalledWith({
		pathname: '/about/library',
		params: { name: 'Bullet Physics', license: 'Zlib' },
	})
})

test('a library shows its licence text', async () => {
	searchParams.mockReturnValue({ name: 'react-native', license: 'MIT' })
	await renderWithProviders(<LibraryScreen />)

	expect(screen.getByText(/Copyright \(c\) Meta Platforms/)).toBeTruthy()
	expect(screen.queryByText('Leer la licencia completa')).toBeNull()
})

test("Google's terms open on the web", async () => {
	const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true)
	searchParams.mockReturnValue({
		name: 'com.google.mlkit',
		license: 'ML Kit Terms of Service',
	})
	await renderWithProviders(<LibraryScreen />)

	await fireEvent.press(screen.getByText('Leer la licencia completa'))

	expect(openURL).toHaveBeenCalledWith(
		'https://developers.google.com/ml-kit/terms',
	)
})
