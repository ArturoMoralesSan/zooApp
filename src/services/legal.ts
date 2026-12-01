import * as WebBrowser from 'expo-web-browser'
import { Linking } from 'react-native'

import { checkOffline } from '@/hooks/useNetworkStatus'
import { getStrings } from '@/i18n'
import { notifyOffline } from '@/services/offline-notice'
import colors from '@/theme/colors'

// The legal texts live on the landing site, not in the app: the Instituto
// can update them without an app release, and every user reads the current
// version.
const LEGAL_PAGES = {
	privacy: {
		url: 'https://landing.zooappdurango.digital/privacidad.html',
	},
	terms: {
		url: 'https://landing.zooappdurango.digital/terminos.html',
	},
} as const

export type LegalPage = keyof typeof LEGAL_PAGES

// Opens the page in a Custom Tab over the app, so Back returns to the screen
// that opened it.
export async function openLegalPage(page: LegalPage) {
	const { url } = LEGAL_PAGES[page]

	if (await checkOffline()) {
		notifyOffline(getStrings().common.legalOffline[page])
		return
	}

	try {
		await WebBrowser.openBrowserAsync(url, {
			toolbarColor: colors.esmeralda,
			showTitle: true,
			createTask: false,
		})
	} catch {
		// No browser with Custom Tabs: hand the link to whatever can open it.
		await Linking.openURL(url).catch(() => undefined)
	}
}
