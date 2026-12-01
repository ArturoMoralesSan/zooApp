import { Barlow_700Bold, Barlow_800ExtraBold } from '@expo-google-fonts/barlow'
import {
	NotoSans_500Medium,
	NotoSans_600SemiBold,
	NotoSans_700Bold,
	NotoSans_800ExtraBold,
} from '@expo-google-fonts/noto-sans'
import { useFonts } from 'expo-font'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'
import { KeyboardProvider } from 'react-native-keyboard-controller'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { OfflinePackSync } from '@/components/deck/OfflinePackSync'
import { OfflineBanner } from '@/components/ui/OfflineBanner'
import { AuthProvider } from '@/contexts/AuthContext'
import { useLanguageSetup } from '@/hooks/useLanguage'
import { DataProvider } from '@/services/swr-config'
import { StatusBar } from 'expo-status-bar'
import '../global.css'

// Keep the native splash up until the fonts and the language are ready, so
// the first screen never renders in the system font or the wrong language.
SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
	const [fontsLoaded, fontError] = useFonts({
		Barlow_700Bold,
		Barlow_800ExtraBold,
		NotoSans_500Medium,
		NotoSans_600SemiBold,
		NotoSans_700Bold,
		NotoSans_800ExtraBold,
	})
	// The first screen must already be in the saved language.
	const languageReady = useLanguageSetup()
	const fontsReady = fontsLoaded || !!fontError

	useEffect(() => {
		if (fontsReady && languageReady) {
			SplashScreen.hideAsync()
		}
	}, [fontsReady, languageReady])

	if (!fontsReady || !languageReady) {
		return null
	}

	return (
		<SafeAreaProvider>
			{/* Tracks the keyboard for KeyboardScrollView on every screen. */}
			<KeyboardProvider>
				<DataProvider>
					<AuthProvider>
						<OfflinePackSync />

						{/* Dark icons by default: every screen is white, so the
						    phone's dark theme must not switch them to light. */}
						<StatusBar style='dark' />

						<Stack
							initialRouteName='index'
							screenOptions={{
								headerShown: false,
								// Same as app.json. Set here too so a screen can lock it
								// again at runtime (see Viewer360): once one screen sets an
								// orientation, screens without one would unlock it.
								orientation: 'portrait_up',
							}}
						>
							<Stack.Screen name='index' />
							<Stack.Screen name='splash' />
							<Stack.Screen name='login' />
							<Stack.Screen name='(tabs)' />
						</Stack>

						<OfflineBanner />
					</AuthProvider>
				</DataProvider>
			</KeyboardProvider>
		</SafeAreaProvider>
	)
}
