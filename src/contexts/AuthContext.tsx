import { router } from 'expo-router'
import {
	createContext,
	useContext,
	useEffect,
	useEffectEvent,
	type ReactNode,
} from 'react'

import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useDataRefresh } from '@/hooks/useDataRefresh'
import { isNetworkError } from '@/services/api'
import { resetPackUser } from '@/services/packSync'
import { subscribeSessionExpired } from '@/services/session-expiry'
import type {
	RegisterData,
	SocialLoginData,
	SocialProvider,
	SocialSignUpData,
} from '@/types/auth'

import {
	deleteAccount as authDeleteAccount,
	login as authLogin,
	logout as authLogout,
	register as authRegister,
	socialLogin as authSocialLogin,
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
	socialLogin: (
		provider: SocialProvider,
		data: SocialLoginData | SocialSignUpData,
	) => Promise<User>
	logout: () => Promise<void>
	// No password for accounts created with Google (user.has_password false).
	deleteAccount: (password?: string) => Promise<void>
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

	const socialLogin = async (
		provider: SocialProvider,
		data: SocialLoginData | SocialSignUpData,
	) => {
		const response = await authSocialLogin(provider, data)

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

	// api() already removed the token; the rest goes as on logout, from any
	// screen, back to a login that says why.
	const onSessionExpired = useEffectEvent(() => {
		void clearLocalData().finally(() => {
			if (router.canDismiss()) router.dismissAll()

			router.replace({ pathname: '/login', params: { sessionExpired: '1' } })
		})
	})

	useEffect(() => subscribeSessionExpired(() => onSessionExpired()), [])

	const logout = async () => {
		try {
			await authLogout()
		} finally {
			await clearLocalData()
		}
	}

	// Only after the server deleted the account: a refused password keeps
	// the session and everything on the phone.
	const deleteAccount = async (password?: string) => {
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
		socialLogin,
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
