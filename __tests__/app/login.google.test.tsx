import { afterEach, expect, jest, test } from '@jest/globals'
import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import LoginScreen from '@/app/login'
import SocialSignUpScreen from '@/app/social-sign-up'
import { clearPendingSignUp, getPendingSignUp } from '@/services/socialSignUp'

import {
	__setGoogleError,
	__setGoogleResult,
} from '../../jest/mocks/google-signin'
import { makeUser } from '../../test-utils/factories'
import { renderWithProviders } from '../../test-utils/render'
import { routerSpies, searchParams } from '../../test-utils/router'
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

afterEach(() => {
	clearPendingSignUp()
	jest.clearAllMocks()
})

// POST /auth/google: an existing account signs in; a new one gets the 422 the
// server sends until the age is confirmed.
function serveGoogleAuth(bodies: unknown[], existing: boolean) {
	return http.post(`${API}/auth/google`, async ({ request }) => {
		const body = (await request.json()) as Record<string, unknown>
		bodies.push(body)

		if (!existing && body.age_confirmed !== true) {
			return HttpResponse.json(
				{
					success: false,
					message: 'Debes confirmar que tienes 13 años o más.',
					data: { reason: 'age_confirmation_required' },
				},
				{ status: 422 },
			)
		}

		return HttpResponse.json(
			{
				success: true,
				message: 'ok',
				token: 'token-google',
				user: { ...makeUser(), has_password: false },
				created: !existing,
			},
			{ status: existing ? 200 : 201 },
		)
	})
}

test('an existing account signs in with Google and keeps the token', async () => {
	searchParams.mockReturnValue({})
	const bodies: unknown[] = []
	server.use(serveGoogleAuth(bodies, true))
	__setGoogleResult('google-id-token')

	await renderWithProviders(<LoginScreen />, { auth: true })
	await fireEvent.press(screen.getByText('Continuar con Google'))

	await waitFor(() =>
		expect(routerSpies.replace).toHaveBeenCalledWith('/(tabs)'),
	)
	expect(bodies).toEqual([{ id_token: 'google-id-token' }])
	await expect(SecureStore.getItemAsync('zooapp_token')).resolves.toBe(
		'token-google',
	)
})

test('closing Google’s picker sends nothing', async () => {
	searchParams.mockReturnValue({})
	const bodies: unknown[] = []
	server.use(serveGoogleAuth(bodies, true))
	__setGoogleResult(null)

	await renderWithProviders(<LoginScreen />, { auth: true })
	await fireEvent.press(screen.getByText('Continuar con Google'))

	await waitFor(() =>
		expect(screen.getByText('Continuar con Google')).toBeTruthy(),
	)
	expect(bodies).toEqual([])
	expect(routerSpies.replace).not.toHaveBeenCalled()
})

test('a Google failure shows on the form', async () => {
	searchParams.mockReturnValue({})
	__setGoogleError('DEVELOPER_ERROR')

	await renderWithProviders(<LoginScreen />, { auth: true })
	await fireEvent.press(screen.getByText('Continuar con Google'))

	expect(await screen.findByText('DEVELOPER_ERROR')).toBeTruthy()
})

test('a new account confirms its age and retries with the same token', async () => {
	searchParams.mockReturnValue({})
	const bodies: Record<string, unknown>[] = []
	server.use(serveGoogleAuth(bodies, false))
	__setGoogleResult('google-id-token')

	await renderWithProviders(<LoginScreen />, { auth: true })
	await fireEvent.press(screen.getByText('Continuar con Google'))

	await waitFor(() =>
		expect(routerSpies.push).toHaveBeenCalledWith('/social-sign-up'),
	)
	expect(getPendingSignUp()).toEqual({
		provider: 'google',
		idToken: 'google-id-token',
	})

	await renderWithProviders(<SocialSignUpScreen />, { auth: true })

	// Without the age declaration nothing is sent.
	await fireEvent.press(screen.getByText('Crear cuenta'))
	expect(
		await screen.findByText('Confirma tu edad para crear la cuenta.'),
	).toBeTruthy()
	expect(bodies).toHaveLength(1)

	await fireEvent.changeText(
		screen.getByPlaceholderText('Calle, número y colonia'),
		'Av. 20 de Noviembre 100',
	)
	await fireEvent.changeText(screen.getByPlaceholderText('34000'), '34000')
	await fireEvent.press(screen.getByRole('checkbox', { name: /Tengo 13 años/ }))
	await fireEvent.press(screen.getByText('Crear cuenta'))

	await waitFor(() =>
		expect(routerSpies.replace).toHaveBeenCalledWith('/(tabs)'),
	)
	expect(bodies[1]).toEqual({
		id_token: 'google-id-token',
		age_confirmed: true,
		marketing_consent: false,
		statistics_consent: false,
		address: 'Av. 20 de Noviembre 100',
		postal_code: '34000',
	})
	expect(getPendingSignUp()).toBeNull()
})

test('the sign-up screen without a pending token asks to start over', async () => {
	await renderWithProviders(<SocialSignUpScreen />, { auth: true })

	expect(screen.queryByText('Crear cuenta')).toBeNull()
	expect(screen.getByText(/Pasó demasiado tiempo/)).toBeTruthy()
})
