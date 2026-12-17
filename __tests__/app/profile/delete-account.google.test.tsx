import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import { http, HttpResponse } from 'msw'
import { Alert } from 'react-native'

import DeleteAccountScreen from '@/app/profile/delete-account'

import { makeUser } from '../../../test-utils/factories'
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

// Created with Google: no password field; a confirmation replaces it and the
// request carries no password.
test('an account without a password is deleted after confirming', async () => {
	const user = makeUser({ has_password: false })
	await seedSignedInUser(user)
	const bodies: unknown[] = []

	server.use(
		serveCurrentUser(user),
		http.delete(`${API}/account`, async ({ request }) => {
			bodies.push(await request.json())
			return new HttpResponse(null, { status: 204 })
		}),
	)

	const alert = jest.spyOn(Alert, 'alert')

	await renderWithProviders(<DeleteAccountScreen />, { auth: true })

	expect(await screen.findByText(/Creaste tu cuenta con Google/)).toBeTruthy()
	expect(screen.queryByPlaceholderText('Tu contraseña')).toBeNull()

	await fireEvent.press(screen.getByText('Eliminar mi cuenta'))

	expect(alert).toHaveBeenCalledTimes(1)
	expect(bodies).toEqual([])

	const buttons = alert.mock.calls[0][2] as { onPress?: () => void }[]
	buttons[1].onPress?.()

	await waitFor(() => expect(bodies).toEqual([{}]))
	await waitFor(() =>
		expect(routerSpies.replace).toHaveBeenCalledWith({
			pathname: '/login',
			params: { accountDeleted: '1' },
		}),
	)
})
