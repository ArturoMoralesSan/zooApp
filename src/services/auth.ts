import { getStrings } from '@/i18n'
import type {
	RegisterData,
	SocialLoginData,
	SocialProvider,
	SocialSignUpData,
} from '@/types/auth'
import type { User } from '@/types/user'

import { api, ApiError } from './api'
import { getToken, removeToken, setToken } from './token'

export { getToken }

export type { Level, User } from '@/types/user'

export const userKeys = {
	current: '/user',
}

type AuthResponse = {
	success: boolean
	message: string
	token: string
	user: User
}

type SocialAuthResponse = AuthResponse & {
	// true (with 201) when the account was just created.
	created: boolean
}

type UserResponse = {
	success: boolean
	user: User
}

type LoginData = {
	email: string
	password: string
}

export async function login(data: LoginData): Promise<AuthResponse> {
	const response = await api<AuthResponse>('/login', {
		method: 'POST',
		body: JSON.stringify(data),
	})

	await setToken(response.token)

	return response
}

export async function register(data: RegisterData): Promise<AuthResponse> {
	const response = await api<AuthResponse>('/register', {
		method: 'POST',
		body: JSON.stringify(data),
	})

	await setToken(response.token)

	return response
}

// Signs in with the provider's id_token. A new visitor needs the sign-up
// declarations: without them the server answers 422 with
// `data.reason = 'age_confirmation_required'` (see isSignUpRequired).
export async function socialLogin(
	provider: SocialProvider,
	data: SocialLoginData | SocialSignUpData,
): Promise<SocialAuthResponse> {
	const response = await api<SocialAuthResponse>(`/auth/${provider}`, {
		method: 'POST',
		body: JSON.stringify(data),
	})

	await setToken(response.token)

	return response
}

// The social account has no app account yet: ask for age and consents, then
// retry with the same id_token.
export function isSignUpRequired(error: unknown): boolean {
	return (
		error instanceof ApiError &&
		error.status === 422 &&
		(error.data as { reason?: string } | undefined)?.reason ===
			'age_confirmation_required'
	)
}

export async function getCurrentUser(): Promise<User> {
	const token = await getToken()

	if (!token) {
		throw new Error(getStrings().common.noSession)
	}

	const response = await api<UserResponse>(userKeys.current)

	return response.user
}

// The signed-in user, or null when there is no stored session.
export async function getSessionUser(): Promise<User | null> {
	const token = await getToken()

	if (!token) return null

	return getCurrentUser()
}

export async function logout(): Promise<void> {
	const token = await getToken()

	try {
		if (token) {
			await api('/logout', { method: 'POST' })
		}
	} finally {
		await removeToken()
	}
}

// Permanent and immediate: the server revokes the token, so it goes from
// the phone too. 422 wrong password, 403 staff account, 429 too many tries.
// Accounts created with Google have no password and send none.
export async function deleteAccount(password?: string): Promise<void> {
	await api<void>('/account', {
		method: 'DELETE',
		body: JSON.stringify(password ? { password } : {}),
	})

	await removeToken()
}

export async function isAuthenticated(): Promise<boolean> {
	const token = await getToken()

	return token !== null
}
