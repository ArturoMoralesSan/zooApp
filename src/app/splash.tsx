import { Redirect } from 'expo-router'
import { useEffect, useState } from 'react'
import {
	ActivityIndicator,
	Image,
	ImageBackground,
	Text,
	View,
} from 'react-native'

import { useAuth } from '@/contexts/AuthContext'
import { useStrings } from '@/hooks/useStrings'
import colors from '@/theme/colors'
import { ScreenStatusBar } from '@/components/ui/ScreenStatusBar'

const MIN_SPLASH_TIME = 5000

export default function SplashScreen() {
	const { loading, isAuthenticated } = useAuth()
	const s = useStrings()
	const [splashFinished, setSplashFinished] = useState(false)

	useEffect(() => {
		const timeout = setTimeout(() => {
			setSplashFinished(true)
		}, MIN_SPLASH_TIME)

		return () => clearTimeout(timeout)
	}, [])

	if (splashFinished && !loading) {
		return <Redirect href={isAuthenticated ? '/(tabs)' : '/login'} />
	}

	return (
		<ImageBackground
			source={require('../../assets/images/login-background.png')}
			resizeMode='cover'
			className='flex-1 items-center justify-center'
		>
			<ScreenStatusBar style='light' />

			{/* Capa blanca con 10 % de opacidad */}
			<View pointerEvents='none' className='absolute inset-0 bg-blanco/10' />

			<View className='w-full items-center justify-center px-5'>
				<Image
					source={require('../../assets/images/zooapp-logo.png')}
					resizeMode='contain'
					accessibilityLabel={s.auth.logo}
					className='mb-2.5 h-[180px] w-[230px]'
				/>

				<ActivityIndicator size='large' color={colors.lima} className='mt-8' />

				<Text className='text-meta mt-3 text-blanco'>{s.common.loading}</Text>
			</View>
		</ImageBackground>
	)
}
