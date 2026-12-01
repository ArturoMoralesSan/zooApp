import { AuthCard } from '@/components/auth/AuthCard'
import { AuthSwitchLink } from '@/components/auth/AuthSwitchLink'
import { Button } from '@/components/ui/Button'
import { IconBox } from '@/components/ui/IconBox'
import { KeyboardScrollView } from '@/components/ui/KeyboardScrollView'
import { useScrollBottomSpace } from '@/theme/layout'
import BackButton from '@/components/ui/BackButton'
import { Key01Icon } from '@hugeicons/core-free-icons'
import { router } from 'expo-router'
import { useState } from 'react'

import { useStrings } from '@/hooks/useStrings'
import { ImageBackground, Text, View } from 'react-native'
import { TextField } from '@/components/ui/TextField'
import { ScreenStatusBar } from '@/components/ui/ScreenStatusBar'

export default function ForgotPassword() {
	const bottomSpace = useScrollBottomSpace(48)
	const s = useStrings()
	const [email, setEmail] = useState('')
	const [error, setError] = useState('')

	const handleRecover = () => {
		setError('')

		if (!email.trim()) {
			setError(s.auth.forgot.emailRequired)
			return
		}

		const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

		if (!emailPattern.test(email.trim())) {
			setError(s.auth.forgot.emailInvalid)
			return
		}

		// Aquí conectaremos el endpoint de recuperación de contraseña.
	}

	return (
		<ImageBackground
			source={require('../../assets/images/login-background.png')}
			resizeMode='cover'
			className='flex-1'
		>
			<ScreenStatusBar style='light' />

			<View pointerEvents='none' className='absolute inset-0 bg-blanco/10' />

			<KeyboardScrollView
				className='flex-1'
				contentContainerStyle={{
					flexGrow: 1,
					paddingHorizontal: 20,
					paddingTop: 36,
					paddingBottom: bottomSpace,
				}}
			>
				{/* REGRESAR */}
				<BackButton variant='outline' onPress={() => router.back()} />

				{/* TARJETA (centrada, como en A-03) */}
				<View className='flex-1 justify-center pt-14'>
					<AuthCard>
						{/* ENCABEZADO */}
						<View>
							<IconBox icon={Key01Icon} />

							<Text className='text-h1 mt-4'>{s.auth.forgot.title}</Text>

							<Text className='text-subtitle mt-2'>
								{s.auth.forgot.subtitle}
							</Text>
						</View>

						{/* CORREO */}
						<TextField
							label={s.auth.email}
							className='mt-8'
							error={error || undefined}
							value={email}
							onChangeText={(value) => {
								setEmail(value)
								setError('')
							}}
							placeholder={s.auth.emailPlaceholder}
							autoCapitalize='none'
							autoCorrect={false}
							keyboardType='email-address'
							textContentType='emailAddress'
							autoComplete='email'
							returnKeyType='done'
							onSubmitEditing={handleRecover}
						/>

						{/* ENVIAR INSTRUCCIONES */}
						<Button
							title={s.auth.forgot.submit}
							onPress={handleRecover}
							className='mt-8'
						/>

						{/* VOLVER AL LOGIN */}
						<AuthSwitchLink
							prompt={s.auth.forgot.remember}
							label={s.auth.forgot.logIn}
							onPress={() => router.replace('/login')}
						/>
					</AuthCard>
				</View>
			</KeyboardScrollView>
		</ImageBackground>
	)
}
