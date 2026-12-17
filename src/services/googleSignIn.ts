import {
	GoogleSignin,
	isCancelledResponse,
	isErrorWithCode,
	statusCodes,
} from '@react-native-google-signin/google-signin'
import { Platform } from 'react-native'

import { getStrings } from '@/i18n'

// The "Web application" client from Google Cloud: the id_token is issued for
// it, and the server accepts it (GOOGLE_APP_CLIENT_IDS). On Android the
// package and signing SHA-1 must also be registered as an Android client.
const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim()
const IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim()

let configured = false

// iOS also needs its own client (and the plugin's URL scheme): without it the
// button stays hidden there.
export function isGoogleSignInAvailable(): boolean {
	if (!WEB_CLIENT_ID) return false

	return Platform.OS !== 'ios' || Boolean(IOS_CLIENT_ID)
}

function configure() {
	if (configured) return

	GoogleSignin.configure({
		webClientId: WEB_CLIENT_ID,
		iosClientId: IOS_CLIENT_ID || undefined,
	})
	configured = true
}

// Opens Google's account picker and returns the id_token for the server, or
// null when the user closes it. Other failures (no Play services, a client
// not set up in Google Cloud) reject.
export async function getGoogleIdToken(): Promise<string | null> {
	configure()

	try {
		await GoogleSignin.hasPlayServices({
			showPlayServicesUpdateDialog: true,
		})

		const response = await GoogleSignin.signIn()

		if (isCancelledResponse(response)) return null

		// Null only when webClientId doesn't match a web client of the project.
		if (!response.data.idToken) {
			throw new Error(getStrings().auth.google.notConfigured)
		}

		return response.data.idToken
	} catch (error) {
		if (
			isErrorWithCode(error) &&
			(error.code === statusCodes.SIGN_IN_CANCELLED ||
				error.code === statusCodes.IN_PROGRESS)
		) {
			return null
		}

		throw error
	} finally {
		// The app keeps only its own token: signing out of Google here makes
		// the next tap show the account picker again instead of reusing it.
		await GoogleSignin.signOut().catch(() => undefined)
	}
}
