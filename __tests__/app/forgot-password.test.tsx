import { beforeEach, expect, jest, test } from '@jest/globals'
import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import * as WebBrowser from 'expo-web-browser'
import { http, HttpResponse } from 'msw'

import ForgotPasswordScreen from '@/app/forgot-password'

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
jest.mock('expo-web-browser', () => ({ openAuthSessionAsync: jest.fn() }))

const openAuthSession = jest.mocked(WebBrowser.openAuthSessionAsync)
const RESET_URL = 'http://api.test/reset-password?email=ana%40example.com'

function serveForgot(bodies: unknown[] = []) {
	server.use(
		http.post(`${API}/password/forgot`, async ({ request }) => {
			bodies.push(await request.json())

			return HttpResponse.json({
				success: true,
				message: '',
				data: { reset_url: RESET_URL, expires_in_minutes: 15 },
			})
		}),
	)
}

async function submit(email: string) {
	await fireEvent.changeText(
		screen.getByPlaceholderText('correo@ejemplo.com'),
		email,
	)
	await fireEvent.press(screen.getByText('Enviar código'))
}

beforeEach(() => {
	openAuthSession.mockReset()
})

test('sends the code and opens the reset page, then goes to login', async () => {
	const bodies: unknown[] = []
	serveForgot(bodies)
	openAuthSession.mockResolvedValue({
		type: 'success',
		url: 'zooapp://login?passwordReset=1',
	})

	await renderWithProviders(<ForgotPasswordScreen />, { auth: true })
	await submit(' ana@example.com ')

	await waitFor(() =>
		expect(routerSpies.replace).toHaveBeenCalledWith({
			pathname: '/login',
			params: { passwordReset: '1' },
		}),
	)
	expect(bodies).toEqual([{ email: 'ana@example.com' }])
	expect(openAuthSession).toHaveBeenCalledWith(
		RESET_URL,
		'zooapp://login?passwordReset=1',
		expect.anything(),
	)
})

test('closing the page keeps the screen so it can be opened again', async () => {
	serveForgot()
	// The module is mocked, so its WebBrowserResultType enum isn't loaded.
	openAuthSession.mockResolvedValue({
		type: 'cancel',
	} as unknown as WebBrowser.WebBrowserAuthSessionResult)

	await renderWithProviders(<ForgotPasswordScreen />, { auth: true })
	await submit('ana@example.com')

	expect(await screen.findByText('Revisa tu correo')).toBeTruthy()
	expect(routerSpies.replace).not.toHaveBeenCalled()

	await fireEvent.press(screen.getByText('Escribir el código'))
	await waitFor(() => expect(openAuthSession).toHaveBeenCalledTimes(2))
})

test('an invalid email never reaches the server', async () => {
	await renderWithProviders(<ForgotPasswordScreen />, { auth: true })
	await submit('no-es-correo')

	expect(
		await screen.findByText('Ingresa un correo electrónico válido.'),
	).toBeTruthy()
	expect(openAuthSession).not.toHaveBeenCalled()
})

test('too many requests shows the server message', async () => {
	server.use(
		http.post(`${API}/password/forgot`, () =>
			HttpResponse.json({ message: 'Demasiados intentos.' }, { status: 429 }),
		),
	)

	await renderWithProviders(<ForgotPasswordScreen />, { auth: true })
	await submit('ana@example.com')

	expect(await screen.findByText('Demasiados intentos.')).toBeTruthy()
	expect(openAuthSession).not.toHaveBeenCalled()
})
