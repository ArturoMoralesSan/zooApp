import { getStrings } from '@/i18n'
import type { RegisterData } from '@/types/auth'
import type { User } from '@/types/user'

import { api } from './api'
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
export async function deleteAccount(password: string): Promise<void> {
	await api<void>('/account', {
		method: 'DELETE',
		body: JSON.stringify({ password }),
	})

	await removeToken()
}

export async function isAuthenticated(): Promise<boolean> {
	const token = await getToken()

	return token !== null
}
