import { AuthCard } from '@/components/auth/AuthCard'
import { AuthSwitchLink } from '@/components/auth/AuthSwitchLink'
import { GoogleButton } from '@/components/auth/GoogleButton'
import {
	RegisterConsents,
	type RegisterConsentsValue,
} from '@/components/auth/RegisterConsents'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Notice'
import { KeyboardScrollView } from '@/components/ui/KeyboardScrollView'
import { useScrollBottomSpace } from '@/theme/layout'
import BackButton from '@/components/ui/BackButton'
import { RegisterHeader } from '@/components/auth/RegisterHeader'
import { useAuth } from '@/contexts/AuthContext'
import { useGoogleSignIn } from '@/hooks/useGoogleSignIn'
import { checkOffline } from '@/hooks/useNetworkStatus'
import { ApiValidationError, isNetworkError } from '@/services/api'
import { notifyOffline } from '@/services/offline-notice'
import { PasswordField } from '@/components/ui/PasswordField'
import { ShippingAddressFields } from '@/components/auth/ShippingAddressFields'
import { TextField } from '@/components/ui/TextField'
import type { RegisterFormErrors as FormErrors } from '@/types/auth'
import { useStrings } from '@/hooks/useStrings'
import { validateRegisterForm } from '@/utils/auth'
import { router } from 'expo-router'
import { useState } from 'react'
import { Image, ImageBackground, View } from 'react-native'
import { ScreenStatusBar } from '@/components/ui/ScreenStatusBar'

export default function Register() {
	const bottomSpace = useScrollBottomSpace(48)
	const { register } = useAuth()
	const s = useStrings()

	const [name, setName] = useState('')
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [passwordConfirmation, setPasswordConfirmation] = useState('')
	const [address, setAddress] = useState('')
	const [postalCode, setPostalCode] = useState('')
	const [consents, setConsents] = useState<RegisterConsentsValue>({
		ageConfirmed: false,
		marketing: false,
		statistics: false,
	})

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

	const handleRegister = async () => {
		if (loading) return

		setError('')
		setErrors({})

		const localErrors = validateRegisterForm(s, {
			name,
			email,
			password,
			passwordConfirmation,
			ageConfirmed: consents.ageConfirmed,
			postalCode,
		})

		if (Object.keys(localErrors).length > 0) {
			setErrors(localErrors)
			return
		}

		// Not sent while offline: the request would only fail.
		if (await checkOffline()) {
			notifyOffline(s.auth.register.offline)
			return
		}

		try {
			setLoading(true)

			await register({
				name: name.trim(),
				email: email.trim(),
				password,
				password_confirmation: passwordConfirmation,
				age_confirmed: true,
				marketing_consent: consents.marketing,
				statistics_consent: consents.statistics,
				address: address.trim() || null,
				postal_code: postalCode.trim() || null,
			})

			router.replace('/(tabs)')
		} catch (err) {
			if (isNetworkError(err)) {
				notifyOffline(s.auth.register.offline)
				return
			}

			if (err instanceof ApiValidationError) {
				const apiErrors: FormErrors = {}

				if (err.errors.name?.[0]) {
					apiErrors.name = err.errors.name[0]
				}

				if (err.errors.email?.[0]) {
					apiErrors.email = err.errors.email[0]
				}

				if (err.errors.password?.[0]) {
					apiErrors.password = err.errors.password[0]
				}

				if (err.errors.password_confirmation?.[0]) {
					apiErrors.password_confirmation = err.errors.password_confirmation[0]
				}

				if (err.errors.address?.[0]) {
					apiErrors.address = err.errors.address[0]
				}

				if (err.errors.postal_code?.[0]) {
					apiErrors.postal_code = err.errors.postal_code[0]
				}

				if (Object.keys(apiErrors).length > 0) {
					setErrors(apiErrors)
				} else {
					setError(s.auth.checkYourData)
				}

				return
			}

			setError(err instanceof Error ? err.message : s.auth.register.failed)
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

				{/* LOGO: small, at the right of the back button row (A-04) */}
				<View className='mt-4 items-end'>
					<Image
						source={require('../../assets/images/zooapp-logo.png')}
						resizeMode='contain'
						accessibilityLabel={s.auth.logo}
						className='h-12 w-16'
					/>
				</View>

				{/* TARJETA */}
				<AuthCard>
					{/* ENCABEZADO */}
					<RegisterHeader />

					{/* NOMBRE */}
					<TextField
						label={s.auth.register.name}
						className='mt-8'
						error={errors.name}
						value={name}
						onChangeText={(value) => {
							setName(value)
							clearFieldError('name')
						}}
						placeholder={s.auth.register.namePlaceholder}
						autoCapitalize='words'
						autoCorrect={false}
						returnKeyType='next'
					/>

					{/* CORREO */}
					<TextField
						label={s.auth.email}
						error={errors.email}
						value={email}
						onChangeText={(value) => {
							setEmail(value)
							clearFieldError('email')
						}}
						placeholder={s.auth.emailPlaceholder}
						keyboardType='email-address'
						autoCapitalize='none'
						autoCorrect={false}
						textContentType='emailAddress'
						autoComplete='email'
						returnKeyType='next'
					/>

					{/* CONTRASEÑA */}
					<PasswordField
						label={s.auth.password}
						error={errors.password}
						value={password}
						onChangeText={(value) => {
							setPassword(value)
							clearFieldError('password')
							clearFieldError('password_confirmation')
						}}
						placeholder={s.auth.register.passwordPlaceholder}
						autoCapitalize='none'
						autoCorrect={false}
						textContentType='newPassword'
						autoComplete='new-password'
						returnKeyType='next'
					/>

					{/* CONFIRMAR CONTRASEÑA */}
					<PasswordField
						label={s.auth.register.confirmPassword}
						error={errors.password_confirmation}
						showLabel={s.auth.register.showConfirmation}
						hideLabel={s.auth.register.hideConfirmation}
						value={passwordConfirmation}
						onChangeText={(value) => {
							setPasswordConfirmation(value)
							clearFieldError('password_confirmation')
						}}
						placeholder={s.auth.register.confirmPlaceholder}
						autoCapitalize='none'
						autoCorrect={false}
						textContentType='newPassword'
						autoComplete='new-password'
						returnKeyType='done'
						onSubmitEditing={handleRegister}
					/>

					{/* DIRECCIÓN (OPCIONAL, PARA EL DIPLOMA) */}
					<ShippingAddressFields
						address={address}
						postalCode={postalCode}
						errors={errors}
						onAddressChange={(value) => {
							setAddress(value)
							clearFieldError('address')
						}}
						onPostalCodeChange={(value) => {
							setPostalCode(value)
							clearFieldError('postal_code')
						}}
					/>

					{/* EDAD, CONSENTIMIENTOS Y TEXTOS LEGALES */}
					<RegisterConsents
						className='mt-6'
						value={consents}
						onChange={(value) => {
							setConsents(value)
							if (value.ageConfirmed) clearFieldError('age_confirmed')
						}}
						ageError={errors.age_confirmed}
					/>

					{/* ERROR GENERAL */}
					{error !== '' && (
						<Notice
							tone='error'
							title={s.auth.register.errorTitle}
							message={error}
							className='mt-5'
						/>
					)}

					{/* BOTÓN CREAR CUENTA */}
					<Button
						title={s.auth.register.submit}
						onPress={handleRegister}
						loading={loading}
						className='mt-8'
					/>

					{/* CONTINUAR CON GOOGLE */}
					<GoogleButton
						onPress={() => void google.signIn()}
						loading={google.loading}
						className='mt-5'
					/>

					{/* INICIAR SESIÓN */}
					<AuthSwitchLink
						prompt={s.auth.register.haveAccount}
						label={s.auth.register.logIn}
						onPress={() => router.replace('/login')}
					/>
				</AuthCard>
			</KeyboardScrollView>
		</ImageBackground>
	)
}
