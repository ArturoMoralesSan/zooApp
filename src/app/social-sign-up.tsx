import { router } from 'expo-router'
import { useState } from 'react'
import { ImageBackground, Text, View } from 'react-native'

import { AuthCard } from '@/components/auth/AuthCard'
import {
	RegisterConsents,
	type RegisterConsentsValue,
} from '@/components/auth/RegisterConsents'
import { ShippingAddressFields } from '@/components/auth/ShippingAddressFields'
import BackButton from '@/components/ui/BackButton'
import { Button } from '@/components/ui/Button'
import { KeyboardScrollView } from '@/components/ui/KeyboardScrollView'
import { Notice } from '@/components/ui/Notice'
import { ScreenStatusBar } from '@/components/ui/ScreenStatusBar'
import { useAuth } from '@/contexts/AuthContext'
import { checkOffline } from '@/hooks/useNetworkStatus'
import { useStrings } from '@/hooks/useStrings'
import { ApiError, ApiValidationError, isNetworkError } from '@/services/api'
import { notifyOffline } from '@/services/offline-notice'
import { clearPendingSignUp, getPendingSignUp } from '@/services/socialSignUp'
import { useScrollBottomSpace } from '@/theme/layout'
import type { RegisterFormErrors as FormErrors } from '@/types/auth'
import { validatePostalCode } from '@/utils/auth'

// After "Continuar con Google" with no ZooApp account yet: the same
// declarations as sign-up (age, optional consents) plus the optional address,
// then the same id_token again. Name and email come from Google.
export default function SocialSignUp() {
	const s = useStrings()
	const bottomSpace = useScrollBottomSpace(48)
	const { socialLogin } = useAuth()
	// Read once: the token lives in memory and this screen is its only reader.
	const [pending] = useState(getPendingSignUp)

	const [consents, setConsents] = useState<RegisterConsentsValue>({
		ageConfirmed: false,
		marketing: false,
		statistics: false,
	})
	const [address, setAddress] = useState('')
	const [postalCode, setPostalCode] = useState('')
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState('')
	const [errors, setErrors] = useState<FormErrors>({})

	const clearFieldError = (field: keyof FormErrors) => {
		setErrors((current) => ({ ...current, [field]: undefined }))
		setError('')
	}

	const handleSubmit = async () => {
		if (loading || !pending) return

		setError('')

		const localErrors: FormErrors = {}

		if (!consents.ageConfirmed) localErrors.age_confirmed = s.auth.ageRequired

		const postalCodeError = validatePostalCode(s, postalCode)
		if (postalCodeError) localErrors.postal_code = postalCodeError

		setErrors(localErrors)
		if (Object.keys(localErrors).length > 0) return

		if (await checkOffline()) {
			notifyOffline(s.auth.register.offline)
			return
		}

		try {
			setLoading(true)

			await socialLogin({
				code: pending.code,
				code_verifier: pending.verifier,
				age_confirmed: true,
				marketing_consent: consents.marketing,
				statistics_consent: consents.statistics,
				address: address.trim() || null,
				postal_code: postalCode.trim() || null,
			})

			clearPendingSignUp()
			router.replace('/(tabs)')
		} catch (err) {
			if (isNetworkError(err)) {
				notifyOffline(s.auth.register.offline)
				return
			}

			if (err instanceof ApiValidationError) {
				setErrors({
					address: err.errors.address?.[0],
					postal_code: err.errors.postal_code?.[0],
				})
				setError(s.auth.checkYourData)
				return
			}

			// The code lasts 10 minutes: past that, start over from login.
			if (err instanceof ApiError && err.status === 401) {
				setError(s.auth.google.expired)
				return
			}

			setError(err instanceof Error ? err.message : s.auth.register.failed)
		} finally {
			setLoading(false)
		}
	}

	const goBack = () => {
		clearPendingSignUp()
		router.back()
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
				<BackButton variant='outline' onPress={goBack} />

				<AuthCard>
					<View className='items-center'>
						<Text className='text-h1 text-center'>
							{s.auth.google.signUpTitle}
						</Text>
						<Text className='text-subtitle mt-2 text-center'>
							{s.auth.google.signUpSubtitle}
						</Text>
					</View>

					{pending ? (
						<>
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

							<RegisterConsents
								className='mt-6'
								value={consents}
								onChange={(value) => {
									setConsents(value)
									if (value.ageConfirmed) clearFieldError('age_confirmed')
								}}
								ageError={errors.age_confirmed}
							/>

							{error !== '' && (
								<Notice
									tone='error'
									title={s.auth.register.errorTitle}
									message={error}
									className='mt-5'
								/>
							)}

							<Button
								title={s.auth.register.submit}
								onPress={() => void handleSubmit()}
								loading={loading}
								className='mt-8'
							/>
						</>
					) : (
						// Reopened after the app restarted: the token is gone.
						<Notice
							tone='warning'
							title={s.auth.register.errorTitle}
							message={s.auth.google.expired}
							className='mt-6'
						/>
					)}
				</AuthCard>
			</KeyboardScrollView>
		</ImageBackground>
	)
}
