import { AuthCard } from '@/components/auth/AuthCard'
import { AuthSwitchLink } from '@/components/auth/AuthSwitchLink'
import { Button } from '@/components/ui/Button'
import { IconBox } from '@/components/ui/IconBox'
import { KeyboardScrollView } from '@/components/ui/KeyboardScrollView'
import { useScrollBottomSpace } from '@/theme/layout'
import BackButton from '@/components/ui/BackButton'
import { Key01Icon } from '@hugeicons/core-free-icons'
import { Notice } from '@/components/ui/Notice'
import Toast from '@/components/ui/Toast'
import { checkOffline } from '@/hooks/useNetworkStatus'
import { ApiValidationError, isNetworkError } from '@/services/api'
import { notifyOffline } from '@/services/offline-notice'
import {
	openPasswordResetPage,
	requestPasswordReset,
} from '@/services/passwordReset'
import { router } from 'expo-router'
import { useState } from 'react'

import { useStrings } from '@/hooks/useStrings'
import { ImageBackground, Text, View } from 'react-native'
import { TextField } from '@/components/ui/TextField'
import { ScreenStatusBar } from '@/components/ui/ScreenStatusBar'

type SentCode = {
	resetUrl: string
	minutes: number
}

export default function ForgotPassword() {
	const bottomSpace = useScrollBottomSpace(48)
	const s = useStrings()
	const [email, setEmail] = useState('')
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(false)
	const [failed, setFailed] = useState('')
	// Set once the code was sent: the page can be reopened if it was closed.
	const [sent, setSent] = useState<SentCode | null>(null)

	// The code is entered on the web. Back through the page's button: the
	// password changed, so login says so.
	const openPage = async (url: string) => {
		if (await openPasswordResetPage(url)) {
			router.replace({ pathname: '/login', params: { passwordReset: '1' } })
		}
	}

	const handleRecover = async () => {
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

		if (await checkOffline()) {
			notifyOffline(s.auth.forgot.offline)
			return
		}

		try {
			setLoading(true)

			const data = await requestPasswordReset(email.trim())

			setSent({ resetUrl: data.reset_url, minutes: data.expires_in_minutes })
			await openPage(data.reset_url)
		} catch (err) {
			if (isNetworkError(err)) {
				notifyOffline(s.auth.forgot.offline)
				return
			}

			if (err instanceof ApiValidationError && err.errors.email?.[0]) {
				setError(err.errors.email[0])
				return
			}

			// 429 (too many tries) and server errors carry the server's message.
			setFailed(err instanceof Error ? err.message : s.auth.forgot.failed)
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
				visible={failed !== ''}
				type='error'
				title={s.auth.forgot.errorTitle}
				message={failed}
				onHide={() => setFailed('')}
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
								setSent(null)
							}}
							placeholder={s.auth.emailPlaceholder}
							autoCapitalize='none'
							autoCorrect={false}
							keyboardType='email-address'
							textContentType='emailAddress'
							autoComplete='email'
							returnKeyType='done'
							onSubmitEditing={() => void handleRecover()}
						/>

						{/* CÓDIGO ENVIADO: la página se puede volver a abrir */}
						{sent && (
							<Notice
								tone='success'
								title={s.auth.forgot.sentTitle}
								message={s.auth.forgot.sentMessage(sent.minutes)}
								className='mt-6'
							/>
						)}

						{sent ? (
							<Button
								title={s.auth.forgot.openPage}
								onPress={() => void openPage(sent.resetUrl)}
								className='mt-8'
							/>
						) : (
							<Button
								title={s.auth.forgot.submit}
								onPress={() => void handleRecover()}
								loading={loading}
								disabled={loading}
								className='mt-8'
							/>
						)}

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
