import * as WebBrowser from 'expo-web-browser'
import { Linking } from 'react-native'

import colors from '@/theme/colors'

import { api } from './api'

type PasswordResetResponse = {
	success: boolean
	message: string
	data: {
		reset_url: string
		expires_in_minutes: number
	}
}

// Mails a 6-digit code and returns the web page where the code and the new
// password are entered: the change itself happens on the web, not in the
// app. The server answers the same whether or not the account exists.
export async function requestPasswordReset(
	email: string,
): Promise<PasswordResetResponse['data']> {
	const response = await api<PasswordResetResponse>('/password/forgot', {
		method: 'POST',
		body: JSON.stringify({ email }),
	})

	return response.data
}

// The web page's "Volver a la app" button opens this link (the server's
// APP_MOBILE_PASSWORD_RESET_URL). Inside the auth session it closes the tab
// and comes back here; opened from the email it lands on /login through
// expo-router.
export const PASSWORD_RESET_RETURN_URL = 'zooapp://login?passwordReset=1'

// Opens the reset page over the app. Resolves true when the user finished
// and came back through the page's button, false when they closed it.
export async function openPasswordResetPage(url: string): Promise<boolean> {
	try {
		const result = await WebBrowser.openAuthSessionAsync(
			url,
			PASSWORD_RESET_RETURN_URL,
			{
				toolbarColor: colors.esmeralda,
				showTitle: true,
				createTask: false,
			},
		)

		return result.type === 'success'
	} catch {
		// No browser with Custom Tabs: hand the link to whatever can open it.
		// The page's button still brings the user back to /login.
		await Linking.openURL(url).catch(() => undefined)

		return false
	}
}
