import { expect, jest, test } from '@jest/globals'
import { screen } from '@testing-library/react-native'

import LoginScreen from '@/app/login'

import { renderWithProviders } from '../../test-utils/render'
import { searchParams } from '../../test-utils/router'

jest.mock(
	'expo-router',
	() =>
		jest.requireActual<typeof import('../../test-utils/router')>(
			'../../test-utils/router',
		).expoRouterMock,
)
jest.mock(
	'react-native-safe-area-context',
	() =>
		jest.requireActual<{ default: object }>(
			'react-native-safe-area-context/jest/mock',
		).default,
)
jest.mock('react-native-keyboard-controller', () =>
	jest.requireActual('react-native-keyboard-controller/jest'),
)

test('login confirms that the account was deleted', async () => {
	searchParams.mockReturnValue({ accountDeleted: '1' })

	await renderWithProviders(<LoginScreen />, { auth: true })

	expect(await screen.findByText('Cuenta eliminada')).toBeTruthy()
})

test('a normal login shows no confirmation', async () => {
	searchParams.mockReturnValue({})

	await renderWithProviders(<LoginScreen />, { auth: true })

	expect(screen.queryByText('Cuenta eliminada')).toBeNull()
	expect(screen.queryByText('Contraseña actualizada')).toBeNull()
})

test('login confirms that the password was reset', async () => {
	searchParams.mockReturnValue({ passwordReset: '1' })

	await renderWithProviders(<LoginScreen />, { auth: true })

	expect(await screen.findByText('Contraseña actualizada')).toBeTruthy()
})

test('login explains that the session expired', async () => {
	searchParams.mockReturnValue({ sessionExpired: '1' })

	await renderWithProviders(<LoginScreen />, { auth: true })

	expect(await screen.findByText('Tu sesión expiró')).toBeTruthy()
})
