import { router } from 'expo-router'
import { useState } from 'react'

import { useAuth } from '@/contexts/AuthContext'
import { checkOffline } from '@/hooks/useNetworkStatus'
import { useStrings } from '@/hooks/useStrings'
import { isNetworkError } from '@/services/api'
import { isSignUpRequired } from '@/services/auth'
import { notifyOffline } from '@/services/offline-notice'
import { setPendingSignUp } from '@/services/socialSignUp'
import {
	startWebSignIn,
	type WebSignInResult,
} from '@/services/socialWebSignIn'

// "Continuar con Google" on login and sign-up, through the server's page in
// the browser. An existing account (or one with the same email) signs in; a
// new one goes to /social-sign-up for the age and consents, with the same code.
export function useGoogleSignIn(onError: (message: string) => void) {
	const s = useStrings()
	const { socialLogin } = useAuth()
	const [loading, setLoading] = useState(false)

	const signIn = async () => {
		if (loading) return

		// Not started while offline: the browser would only show an error page.
		if (await checkOffline()) {
			notifyOffline(s.auth.google.offline)
			return
		}

		setLoading(true)

		let signIn: WebSignInResult | null = null

		try {
			signIn = await startWebSignIn('google')

			if (!signIn) return

			await socialLogin({ code: signIn.code, code_verifier: signIn.verifier })

			router.replace('/(tabs)')
		} catch (error) {
			if (signIn && isSignUpRequired(error)) {
				setPendingSignUp({ provider: 'google', ...signIn })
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
