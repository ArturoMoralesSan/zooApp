import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import { http, HttpResponse } from 'msw'

import RegisterScreen from '@/app/register'

import { makeUser } from '../../test-utils/factories'
import { renderWithProviders } from '../../test-utils/render'
import { routerSpies } from '../../test-utils/router'
import { API, server } from '../../test-utils/server'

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
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn() }))

async function fillForm() {
	await fireEvent.changeText(screen.getByPlaceholderText('Tu nombre'), 'Ana')
	await fireEvent.changeText(
		screen.getByPlaceholderText('correo@ejemplo.com'),
		'ana@example.com',
	)
	await fireEvent.changeText(
		screen.getByPlaceholderText('Mínimo 8, con letras y números'),
		'secreto123',
	)
	await fireEvent.changeText(
		screen.getByPlaceholderText('Repite tu contraseña'),
		'secreto123',
	)
}

test('the account is created only after the age declaration', async () => {
	const bodies: unknown[] = []
	server.use(
		http.post(`${API}/register`, async ({ request }) => {
			bodies.push(await request.json())

			return HttpResponse.json(
				{ success: true, message: '', token: 't', user: makeUser() },
				{ status: 201 },
			)
		}),
	)
	await renderWithProviders(<RegisterScreen />, { auth: true })
	await fillForm()

	await fireEvent.press(screen.getByText('Crear cuenta'))
	expect(
		await screen.findByText('Confirma tu edad para crear la cuenta.'),
	).toBeTruthy()
	expect(bodies).toHaveLength(0)

	await fireEvent.press(screen.getByRole('checkbox', { name: /Tengo 13 años/ }))
	await fireEvent.press(
		screen.getByRole('checkbox', { name: /estadísticas de mi uso/ }),
	)
	await fireEvent.press(screen.getByText('Crear cuenta'))

	await waitFor(() =>
		expect(routerSpies.replace).toHaveBeenCalledWith('/(tabs)'),
	)
	expect(bodies).toEqual([
		expect.objectContaining({
			email: 'ana@example.com',
			age_confirmed: true,
			marketing_consent: false,
			statistics_consent: true,
		}),
	])
})
