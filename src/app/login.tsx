import { AuthCard } from '@/components/auth/AuthCard'
import { AuthSwitchLink } from '@/components/auth/AuthSwitchLink'
import { GoogleButton } from '@/components/auth/GoogleButton'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Notice'
import { TextLink } from '@/components/ui/TextLink'
import { KeyboardScrollView } from '@/components/ui/KeyboardScrollView'
import { useScrollBottomSpace } from '@/theme/layout'
import { useAuth } from '@/contexts/AuthContext'
import { useGoogleSignIn } from '@/hooks/useGoogleSignIn'
import { checkOffline } from '@/hooks/useNetworkStatus'
import { useStrings } from '@/hooks/useStrings'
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

export default function Login() {
	const bottomSpace = useScrollBottomSpace(48)
	const { login } = useAuth()
	const s = useStrings()
	// Set by Perfil → Eliminar cuenta, the only way to know it worked. The
	// toast follows the param, so it also shows when login is already mounted.
	// passwordReset: set by "Recuperar contraseña" and by the reset page's
	// zooapp://login?passwordReset=1 link. sessionExpired: set by
	// AuthProvider when the server rejects the session (401).
	const { accountDeleted, passwordReset, sessionExpired } =
		useLocalSearchParams<{
			accountDeleted?: string
			passwordReset?: string
			sessionExpired?: string
		}>()

	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState('')
	const [errors, setErrors] = useState<FormErrors>({})
	const google = useGoogleSignIn(setError)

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
			localErrors.email = s.auth.emailRequired
		}

		if (!password) {
			localErrors.password = s.auth.passwordRequired
		}

		if (Object.keys(localErrors).length > 0) {
			setErrors(localErrors)
			return
		}

		// Not sent while offline: the request would only fail.
		if (await checkOffline()) {
			notifyOffline(s.auth.login.offline)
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
				notifyOffline(s.auth.login.offline)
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
					setError(s.auth.checkYourData)
				}

				return
			}

			setError(err instanceof Error ? err.message : s.auth.login.failed)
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
				title={s.auth.login.accountDeletedTitle}
				message={s.auth.login.accountDeletedMessage}
				onHide={() => router.setParams({ accountDeleted: undefined })}
			/>

			<Toast
				visible={passwordReset === '1'}
				type='success'
				title={s.auth.login.passwordResetTitle}
				message={s.auth.login.passwordResetMessage}
				onHide={() => router.setParams({ passwordReset: undefined })}
			/>

			<Toast
				visible={sessionExpired === '1'}
				type='warning'
				title={s.auth.login.sessionExpiredTitle}
				message={s.auth.login.sessionExpiredMessage}
				onHide={() => router.setParams({ sessionExpired: undefined })}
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
						accessibilityLabel={s.auth.logo}
						className='h-28 w-32'
					/>
				</View>

				<AuthCard>
					<View className='items-center'>
						<Text className='text-h1 text-center'>{s.auth.login.title}</Text>

						<Text className='text-subtitle mt-2 text-center'>
							{s.auth.login.subtitle}
						</Text>
					</View>

					<TextField
						label={s.auth.email}
						className='mt-8'
						error={errors.email}
						value={email}
						onChangeText={(value) => {
							setEmail(value)
							clearFieldError('email')
						}}
						placeholder={s.auth.emailPlaceholder}
						autoCapitalize='none'
						autoCorrect={false}
						keyboardType='email-address'
						textContentType='emailAddress'
					/>

					<PasswordField
						label={s.auth.password}
						error={errors.password}
						value={password}
						onChangeText={(value) => {
							setPassword(value)
							clearFieldError('password')
						}}
						placeholder={s.auth.login.passwordPlaceholder}
						autoCapitalize='none'
						textContentType='password'
					/>

					<TextLink
						label={s.auth.login.forgotPassword}
						onPress={() => router.push('/forgot-password')}
						className='mt-2 self-end'
					/>

					{error !== '' && (
						<Notice
							tone='error'
							title={s.auth.login.errorTitle}
							message={error}
							className='mt-4'
						/>
					)}

					<Button
						title={s.auth.login.submit}
						onPress={handleLogin}
						loading={loading}
						className='mt-6'
					/>

					<GoogleButton
						onPress={() => void google.signIn()}
						loading={google.loading}
						className='mt-5'
					/>

					<AuthSwitchLink
						prompt={s.auth.login.noAccount}
						label={s.auth.login.signUp}
						onPress={() => router.push('/register')}
					/>
				</AuthCard>
			</KeyboardScrollView>
		</ImageBackground>
	)
}
