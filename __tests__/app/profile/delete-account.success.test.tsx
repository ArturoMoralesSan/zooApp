import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import DeleteAccountScreen from '@/app/profile/delete-account'

import { renderWithProviders } from '../../../test-utils/render'
import { routerSpies } from '../../../test-utils/router'
import { API, server } from '../../../test-utils/server'
import { seedSignedInUser, serveCurrentUser } from '../../../test-utils/session'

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
jest.mock('react-native-keyboard-controller', () =>
	jest.requireActual('react-native-keyboard-controller/jest'),
)

test('a deleted account signs out and goes to login with nothing under it', async () => {
	routerSpies.canDismiss.mockReturnValue(true)
	const { user, copy } = await seedSignedInUser()

	server.use(
		serveCurrentUser(user),
		http.delete(
			`${API}/account`,
			() => new HttpResponse(null, { status: 204 }),
		),
	)

	await renderWithProviders(<DeleteAccountScreen />, { auth: true })
	await fireEvent.changeText(
		screen.getByPlaceholderText('Tu contraseña'),
		'secreto123',
	)
	await fireEvent.press(screen.getByText('Eliminar mi cuenta'))

	await waitFor(() =>
		expect(routerSpies.replace).toHaveBeenCalledWith({
			pathname: '/login',
			params: { accountDeleted: '1' },
		}),
	)
	await expect(SecureStore.getItemAsync('zooapp_token')).resolves.toBeNull()
	expect(copy.exists).toBe(false)
})
