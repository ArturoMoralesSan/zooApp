import * as Crypto from 'expo-crypto'
import * as WebBrowser from 'expo-web-browser'

import { getStrings } from '@/i18n'
import colors from '@/theme/colors'
import type { SocialProvider } from '@/types/auth'

import { api, API_URL } from './api'

// Where the server sends the browser back (its APP_MOBILE_SOCIAL_LOGIN_URL),
// with ?code=… or ?error=<reason>. +native-intent keeps expo-router from
// opening it as a screen: only the auth session below reads it.
export const SOCIAL_AUTH_RETURN_URL = 'zooapp://social-auth'

export const socialKeys = {
	providers: '/auth/providers',
}

type ProvidersResponse = {
	success: boolean
	data: Partial<Record<SocialProvider, boolean>>
}

// The providers the server has credentials for. Anything but `true` counts
// as off, so the button never opens a page that would answer 404.
export async function getSocialProviders(): Promise<
	Record<SocialProvider, boolean>
> {
	const response = await api<ProvidersResponse>(socialKeys.providers)

	return { google: response?.data?.google === true }
}

// The code from the return link, and the secret only this app knows. The
// server exchanges the code only with that secret (PKCE): another app that
// grabs the zooapp:// link gets nothing it can use.
export type WebSignInResult = {
	code: string
	verifier: string
}

function base64Url(base64: string) {
	return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export async function createPkcePair() {
	// 32 random bytes as hex: 64 characters, all allowed in a code_verifier.
	const verifier = Array.from(Crypto.getRandomBytes(32), (byte) =>
		byte.toString(16).padStart(2, '0'),
	).join('')

	const digest = await Crypto.digestStringAsync(
		Crypto.CryptoDigestAlgorithm.SHA256,
		verifier,
		{ encoding: Crypto.CryptoEncoding.BASE64 },
	)

	return { verifier, challenge: base64Url(digest) }
}

function readQuery(url: string): Record<string, string> {
	const query = url.split('?')[1]?.split('#')[0] ?? ''

	return Object.fromEntries(
		query
			.split('&')
			.filter(Boolean)
			.map((pair) => {
				const [key, value = ''] = pair.split('=')
				return [
					decodeURIComponent(key),
					decodeURIComponent(value.replace(/\+/g, ' ')),
				]
			}),
	)
}

function errorMessage(reason: string): string {
	const s = getStrings().auth.google

	if (reason === 'email_required') return s.emailRequired
	if (reason === 'already_linked') return s.alreadyLinked

	return s.failed
}

// Opens the server's sign-in page in the system browser (Custom Tabs on
// Android, ASWebAuthenticationSession on iOS). Resolves with the code when
// the server sends the browser back, null when the user closes it or
// cancels at Google; any other failure rejects with a message to show.
export async function startWebSignIn(
	provider: SocialProvider,
): Promise<WebSignInResult | null> {
	const { verifier, challenge } = await createPkcePair()
	const url = `${API_URL.replace(/\/api$/, '')}/auth/${provider}/app?code_challenge=${challenge}`

	let result: WebBrowser.WebBrowserAuthSessionResult

	try {
		result = await WebBrowser.openAuthSessionAsync(
			url,
			SOCIAL_AUTH_RETURN_URL,
			{
				toolbarColor: colors.esmeralda,
				showTitle: true,
				createTask: false,
			},
		)
	} catch {
		throw new Error(getStrings().auth.google.failed)
	}

	if (result.type !== 'success') return null

	const params = readQuery(result.url)

	if (params.code) return { code: params.code, verifier }
	if (params.error === 'cancelled') return null

	throw new Error(errorMessage(params.error ?? ''))
}
