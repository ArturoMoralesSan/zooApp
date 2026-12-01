import { AuthCard } from '@/components/auth/AuthCard'
import { AuthSwitchLink } from '@/components/auth/AuthSwitchLink'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Notice'
import { TextLink } from '@/components/ui/TextLink'
import { KeyboardScrollView } from '@/components/ui/KeyboardScrollView'
import { useScrollBottomSpace } from '@/theme/layout'
import { useAuth } from '@/contexts/AuthContext'
import { checkOffline } from '@/hooks/useNetworkStatus'
import { ApiValidationError, isNetworkError } from '@/services/api'
import { notifyOffline } from '@/services/offline-notice'
import { PasswordField } from '@/components/ui/PasswordField'
import { TextField } from '@/components/ui/TextField'
import Toast from '@/components/ui/Toast'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { Image, ImageBackground, Text, View } from 'react-native'
import { ScreenStatusBar } from '@/components/ui/ScreenStatusBar'

type FormErrors = {
	email?: string
	password?: string
}

const OFFLINE_MESSAGE = 'Conéctate a internet para iniciar sesión.'

export default function Login() {
	const bottomSpace = useScrollBottomSpace(48)
	const { login } = useAuth()
	// Set by Perfil → Eliminar cuenta, the only way to know it worked. The
	// toast follows the param, so it also shows when login is already mounted.
	const { accountDeleted } = useLocalSearchParams<{ accountDeleted?: string }>()

	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState('')
	const [errors, setErrors] = useState<FormErrors>({})

	const clearFieldError = (field: keyof FormErrors) => {
		setErrors((current) => ({
			...current,
			[field]: undefined,
		}))
		setError('')
	}

	const handleLogin = async () => {
		setError('')
		setErrors({})

		const localErrors: FormErrors = {}

		if (!email.trim()) {
			localErrors.email = 'El correo electrónico es obligatorio.'
		}

		if (!password) {
			localErrors.password = 'La contraseña es obligatoria.'
		}

		if (Object.keys(localErrors).length > 0) {
			setErrors(localErrors)
			return
		}

		// Not sent while offline: the request would only fail.
		if (await checkOffline()) {
			notifyOffline(OFFLINE_MESSAGE)
			return
		}

		try {
			setLoading(true)

			await login({
				email: email.trim(),
				password,
			})

			router.replace('/(tabs)')
		} catch (err) {
			if (isNetworkError(err)) {
				notifyOffline(OFFLINE_MESSAGE)
				return
			}

			if (err instanceof ApiValidationError) {
				const apiErrors: FormErrors = {}

				if (err.errors.email?.[0]) {
					apiErrors.email = err.errors.email[0]
				}

				if (err.errors.password?.[0]) {
					apiErrors.password = err.errors.password[0]
				}

				if (Object.keys(apiErrors).length > 0) {
					setErrors(apiErrors)
				} else {
					setError('Revisa tus datos e inténtalo de nuevo.')
				}

				return
			}

			setError(
				err instanceof Error ? err.message : 'No fue posible iniciar sesión.',
			)
		} finally {
			setLoading(false)
		}
	}

	return (
		<ImageBackground
			source={require('../../assets/images/login-background.png')}
			resizeMode='cover'
			className='flex-1'
		>
			<ScreenStatusBar style='light' />

			<Toast
				visible={accountDeleted === '1'}
				type='success'
				title='Cuenta eliminada'
				message='Tu cuenta y sus datos se eliminaron.'
				onHide={() => router.setParams({ accountDeleted: undefined })}
			/>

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
				<View className='mt-20 items-center'>
					<Image
						source={require('../../assets/images/zooapp-logo.png')}
						resizeMode='contain'
						accessibilityLabel='Logo de ZooApp'
						className='h-28 w-32'
					/>
				</View>

				<AuthCard>
					<View className='items-center'>
						<Text className='text-h1 text-center'>¡Bienvenido a ZooApp!</Text>

						<Text className='text-subtitle mt-2 text-center'>
							Inicia sesión para continuar tu aventura.
						</Text>
					</View>

					<TextField
						label='Correo electrónico'
						className='mt-8'
						error={errors.email}
						value={email}
						onChangeText={(value) => {
							setEmail(value)
							clearFieldError('email')
						}}
						placeholder='correo@ejemplo.com'
						autoCapitalize='none'
						autoCorrect={false}
						keyboardType='email-address'
						textContentType='emailAddress'
					/>

					<PasswordField
						label='Contraseña'
						error={errors.password}
						value={password}
						onChangeText={(value) => {
							setPassword(value)
							clearFieldError('password')
						}}
						placeholder='Tu contraseña'
						autoCapitalize='none'
						textContentType='password'
					/>

					<TextLink
						label='¿Olvidaste tu contraseña?'
						onPress={() => router.push('/forgot-password')}
						className='mt-2 self-end'
					/>

					{error !== '' && (
						<Notice
							tone='error'
							title='No se pudo iniciar sesión'
							message={error}
							className='mt-4'
						/>
					)}

					<Button
						title='Iniciar sesión'
						onPress={handleLogin}
						loading={loading}
						className='mt-6'
					/>

					<AuthSwitchLink
						prompt='¿No tienes una cuenta?'
						label='Regístrate'
						onPress={() => router.push('/register')}
					/>
				</AuthCard>
			</KeyboardScrollView>
		</ImageBackground>
	)
}
