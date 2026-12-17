import { router } from 'expo-router'
import { useState } from 'react'

import { useAuth } from '@/contexts/AuthContext'
import { checkOffline } from '@/hooks/useNetworkStatus'
import { useStrings } from '@/hooks/useStrings'
import { isNetworkError } from '@/services/api'
import { isSignUpRequired } from '@/services/auth'
import { getGoogleIdToken } from '@/services/googleSignIn'
import { notifyOffline } from '@/services/offline-notice'
import { setPendingSignUp } from '@/services/socialSignUp'

// "Continuar con Google" on login and sign-up. An existing account (or one
// with the same email) signs in; a new one goes to /social-sign-up for the
// age and consents, with the same id_token.
export function useGoogleSignIn(onError: (message: string) => void) {
	const s = useStrings()
	const { socialLogin } = useAuth()
	const [loading, setLoading] = useState(false)

	const signIn = async () => {
		if (loading) return

		// Not started while offline: Google's picker would only fail later.
		if (await checkOffline()) {
			notifyOffline(s.auth.google.offline)
			return
		}

		setLoading(true)

		let idToken: string | null = null

		try {
			idToken = await getGoogleIdToken()

			if (!idToken) return

			await socialLogin('google', { id_token: idToken })

			router.replace('/(tabs)')
		} catch (error) {
			if (idToken && isSignUpRequired(error)) {
				setPendingSignUp({ provider: 'google', idToken })
				router.push('/social-sign-up')
				return
			}

			if (isNetworkError(error)) {
				notifyOffline(s.auth.google.offline)
				return
			}

			onError(error instanceof Error ? error.message : s.auth.google.failed)
		} finally {
			setLoading(false)
		}
	}

	return { signIn, loading }
}
