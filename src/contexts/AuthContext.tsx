import { createContext, useContext, type ReactNode } from 'react'

import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useDataRefresh } from '@/hooks/useDataRefresh'
import { isNetworkError } from '@/services/api'
import { resetPackUser } from '@/services/packSync'
import type { RegisterData } from '@/types/auth'

import {
	deleteAccount as authDeleteAccount,
	login as authLogin,
	logout as authLogout,
	register as authRegister,
	type Level,
	type User,
} from '@/services/auth'

type LoginData = {
	email: string
	password: string
}

type AuthContextType = {
	user: User | null
	loading: boolean
	isAuthenticated: boolean

	login: (data: LoginData) => Promise<User>
	register: (data: RegisterData) => Promise<User>
	logout: () => Promise<void>
	deleteAccount: (password: string) => Promise<void>
	refreshUser: () => Promise<User | null>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

type AuthProviderProps = {
	children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
	const {
		data: currentUser,
		error,
		isLoading: loading,
		refresh,
	} = useCurrentUser()
	const { setCurrentUser, clearCache } = useDataRefresh()

	// A failed first load leaves no data, so the user is null as before; a
	// failed refresh keeps the last user, as refreshUser did.
	const user = currentUser ?? null

	const login = async (data: LoginData) => {
		const response = await authLogin(data)

		await setCurrentUser(response.user)

		return response.user
	}

	const register = async (data: RegisterData) => {
		const response = await authRegister(data)

		await setCurrentUser(response.user)

		return response.user
	}

	const refreshUser = async () => (await refresh()) ?? null

	const clearLocalData = async () => {
		try {
			// The user's decrypted cards go; the shared encrypted pack stays.
			await resetPackUser()
		} finally {
			// Even if that failed: the next account must not see this one's data.
			await clearCache()
		}
	}

	const logout = async () => {
		try {
			await authLogout()
		} finally {
			await clearLocalData()
		}
	}

	// Only after the server deleted the account: a refused password keeps
	// the session and everything on the phone.
	const deleteAccount = async (password: string) => {
		await authDeleteAccount(password)
		await clearLocalData()
	}

	const value: AuthContextType = {
		user,
		loading,
		// getSessionUser only hits the network with a stored token, so a
		// network failure means a session we can't check yet: stay signed in
		// and let the screens show their offline states.
		isAuthenticated: user !== null || isNetworkError(error),
		login,
		register,
		logout,
		deleteAccount,
		refreshUser,
	}

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextType {
	const context = useContext(AuthContext)

	if (!context) {
		throw new Error('useAuth debe utilizarse dentro de AuthProvider.')
	}

	return context
}

export type { Level, User }
