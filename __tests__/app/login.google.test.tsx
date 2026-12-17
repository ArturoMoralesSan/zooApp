import { afterEach, expect, jest, test } from '@jest/globals'
import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import * as WebBrowser from 'expo-web-browser'
import { http, HttpResponse } from 'msw'

import LoginScreen from '@/app/login'
import SocialSignUpScreen from '@/app/social-sign-up'
import { clearPendingSignUp, getPendingSignUp } from '@/services/socialSignUp'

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
jest.mock('expo-web-browser', () => ({ openAuthSessionAsync: jest.fn() }))

const openAuthSession = jest.mocked(WebBrowser.openAuthSessionAsync)

// The server's page sends the browser back with this link; the auth session
// resolves with it. The module is mocked, so its result enum isn't loaded.
function browserReturns(url: string | null) {
	openAuthSession.mockResolvedValue(
		(url
			? { type: 'success', url }
			: {
					type: 'cancel',
				}) as unknown as WebBrowser.WebBrowserAuthSessionResult,
	)
}

// The challenge the app opened the page with must be the SHA-256 of the
// verifier it later sends.
async function openedChallenge() {
	const url = String(openAuthSession.mock.calls[0][0])
	expect(url).toMatch(/^http:\/\/api\.test\/auth\/google\/app\?code_challenge=/)
	expect(openAuthSession.mock.calls[0][1]).toBe('zooapp://social-auth')

	return url.split('code_challenge=')[1]
}

async function sha256Base64Url(text: string) {
	const digest = await globalThis.crypto.subtle.digest(
		'SHA-256',
		new TextEncoder().encode(text),
	)

	return Buffer.from(digest).toString('base64url')
}

afterEach(() => {
	clearPendingSignUp()
	jest.clearAllMocks()
})

// POST /auth/exchange: an existing account signs in; a new one gets the 422
// the server sends until the age is confirmed.
function serveGoogleAuth(bodies: unknown[], existing: boolean) {
	return http.post(`${API}/auth/exchange`, async ({ request }) => {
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
	browserReturns('zooapp://social-auth?code=codigo-1')

	await renderWithProviders(<LoginScreen />, { auth: true })
	await fireEvent.press(await screen.findByText('Continuar con Google'))

	await waitFor(() =>
		expect(routerSpies.replace).toHaveBeenCalledWith('/(tabs)'),
	)
	const challenge = await openedChallenge()
	const sent = bodies[0] as { code: string; code_verifier: string }
	expect(sent.code).toBe('codigo-1')
	expect(sent.code_verifier).toMatch(/^[0-9a-f]{64}$/)
	expect(challenge).toBe(await sha256Base64Url(sent.code_verifier))
	await expect(SecureStore.getItemAsync('zooapp_token')).resolves.toBe(
		'token-google',
	)
})

test('closing the browser or cancelling at Google sends nothing', async () => {
	searchParams.mockReturnValue({})
	const bodies: unknown[] = []
	server.use(serveGoogleAuth(bodies, true))
	browserReturns(null)

	await renderWithProviders(<LoginScreen />, { auth: true })
	await fireEvent.press(await screen.findByText('Continuar con Google'))
	browserReturns('zooapp://social-auth?error=cancelled')
	await fireEvent.press(screen.getByText('Continuar con Google'))

	await waitFor(() =>
		expect(screen.getByText('Continuar con Google')).toBeTruthy(),
	)
	expect(bodies).toEqual([])
	expect(routerSpies.replace).not.toHaveBeenCalled()
})

test('an error from the server’s page shows on the form', async () => {
	searchParams.mockReturnValue({})
	browserReturns('zooapp://social-auth?error=email_required')

	await renderWithProviders(<LoginScreen />, { auth: true })
	await fireEvent.press(await screen.findByText('Continuar con Google'))

	expect(
		await screen.findByText(/no compartió un correo verificado/),
	).toBeTruthy()
})

test('without Google on the server there is no button', async () => {
	searchParams.mockReturnValue({})
	server.use(
		http.get(`${API}/auth/providers`, () =>
			HttpResponse.json({ success: true, data: { google: false } }),
		),
	)

	await renderWithProviders(<LoginScreen />, { auth: true })

	expect(await screen.findByText('Iniciar sesión')).toBeTruthy()
	expect(screen.queryByText('Continuar con Google')).toBeNull()
})

test('a new account confirms its age and retries with the same code', async () => {
	searchParams.mockReturnValue({})
	const bodies: Record<string, unknown>[] = []
	server.use(serveGoogleAuth(bodies, false))
	browserReturns('zooapp://social-auth?code=codigo-1')

	await renderWithProviders(<LoginScreen />, { auth: true })
	await fireEvent.press(await screen.findByText('Continuar con Google'))

	await waitFor(() =>
		expect(routerSpies.push).toHaveBeenCalledWith('/social-sign-up'),
	)
	const verifier = bodies[0].code_verifier
	expect(getPendingSignUp()).toEqual({
		provider: 'google',
		code: 'codigo-1',
		verifier,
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
		code: 'codigo-1',
		code_verifier: verifier,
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
