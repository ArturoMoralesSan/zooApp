import { LockPasswordIcon } from '@hugeicons/core-free-icons'
import { router } from 'expo-router'
import { useState } from 'react'
import { Alert, Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { KeyboardScrollView } from '@/components/ui/KeyboardScrollView'
import { Notice } from '@/components/ui/Notice'
import { PasswordField } from '@/components/ui/PasswordField'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { ScreenHeader } from '@/components/ui/TabHeader'
import Toast from '@/components/ui/Toast'
import { TopBar } from '@/components/ui/TopBar'
import { useAuth } from '@/contexts/AuthContext'
import { checkOffline } from '@/hooks/useNetworkStatus'
import { useScrolled } from '@/hooks/useScrolled'
import {
	redirectIfSignedOut,
	useSessionRedirect,
} from '@/hooks/useSessionRedirect'
import { ApiError, ApiValidationError, isNetworkError } from '@/services/api'
import { notifyOffline } from '@/services/offline-notice'
import { useScrollBottomSpace } from '@/theme/layout'

type ErrorToast = { title: string; message: string } | null

// Perfil → Eliminar cuenta: the label the public /eliminar-cuenta page
// points to. Permanent: the server deletes everything at once.
export default function DeleteAccountScreen() {
	const s = useStrings()
	const { deleteAccount, user } = useAuth()
	// Created with Google and never given a password: the server asks for none.
	const needsPassword = user?.has_password !== false
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const bottomSpace = useScrollBottomSpace(32)

	const [password, setPassword] = useState('')
	const [passwordError, setPasswordError] = useState<string>()
	const [staffMessage, setStaffMessage] = useState<string>()
	const [errorToast, setErrorToast] = useState<ErrorToast>(null)
	const [deleting, setDeleting] = useState(false)

	useSessionRedirect()

	const handleDelete = async () => {
		if (needsPassword && !password) {
			setPasswordError(s.profile.passwordToConfirm)
			return
		}

		// With no password to type, a single tap would delete it: confirm first.
		if (!needsPassword) {
			Alert.alert(s.profile.confirmDeleteTitle, s.profile.cannotUndoMessage, [
				{ text: s.profile.cancel, style: 'cancel' },
				{
					text: s.profile.deleteMine,
					style: 'destructive',
					onPress: () => void runDelete(),
				},
			])
			return
		}

		await runDelete()
	}

	const runDelete = async () => {
		if (await checkOffline()) {
			notifyOffline(s.profile.offlineDelete)
			return
		}

		try {
			setDeleting(true)
			setPasswordError(undefined)

			if (await redirectIfSignedOut()) return

			await deleteAccount(needsPassword ? password : undefined)

			// Perfil and the tabs are under this screen: drop them, so Back from
			// login can't return to an account that no longer exists.
			if (router.canDismiss()) router.dismissAll()
			router.replace({ pathname: '/login', params: { accountDeleted: '1' } })
		} catch (error) {
			if (error instanceof ApiValidationError) {
				setPasswordError(error.errors.password?.[0] ?? error.message)
				return
			}

			if (isNetworkError(error)) {
				notifyOffline(s.profile.offlineDelete)
				return
			}

			if (error instanceof ApiError && error.status === 403) {
				setStaffMessage(error.message)
				return
			}

			setErrorToast(
				error instanceof ApiError && error.status === 429
					? {
							title: s.profile.tooManyTitle,
							message: s.profile.tooManyMessage,
						}
					: {
							title: s.profile.deleteFailed,
							message:
								error instanceof Error
									? error.message
									: s.profile.tryAgainLater,
						},
			)
		} finally {
			setDeleting(false)
		}
	}

	return (
		<ScreenBackground>
			<Toast
				visible={errorToast !== null}
				type='error'
				title={errorToast?.title}
				message={errorToast?.message ?? ''}
				onHide={() => setErrorToast(null)}
			/>

			<TopBar
				onBack={() => router.back()}
				title={s.profile.deleteAccount}
				showTitle={pastTitle}
				scrolled={scrolled}
			/>

			<KeyboardScrollView
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='flex-1'
				contentContainerClassName='px-5 pt-2'
				contentContainerStyle={{ paddingBottom: bottomSpace }}
			>
				<ScreenHeader
					title={s.profile.deleteAccount}
					subtitle={s.profile.deleteSubtitle}
					className='mb-6'
					onLayout={onTitleLayout}
				/>

				<Notice
					tone='warning'
					title={s.profile.cannotUndoTitle}
					message={s.profile.cannotUndoMessage}
				/>

				<Card className='mt-4'>
					<Text className='text-h3 text-tinta'>{s.profile.whatIsDeleted}</Text>

					{s.profile.removed.map((item) => (
						<Text key={item} className='text-body mt-2 text-tinta-2'>
							{`•  ${item}`}
						</Text>
					))}

					<Text className='text-h3 mt-4 text-tinta'>
						{s.profile.whatIsKept}
					</Text>

					<Text className='text-body mt-2 text-tinta-2'>
						{s.profile.keptMessage}
					</Text>
				</Card>

				{staffMessage ? (
					<Notice
						tone='error'
						title={s.profile.staffTitle}
						message={staffMessage}
						className='mt-6'
					/>
				) : (
					<View className='mt-6'>
						{needsPassword ? (
							<PasswordField
								label={s.auth.password}
								icon={LockPasswordIcon}
								value={password}
								placeholder={s.auth.login.passwordPlaceholder}
								error={passwordError}
								onChangeText={(value) => {
									setPassword(value)
									setPasswordError(undefined)
								}}
								autoCapitalize='none'
								autoCorrect={false}
								autoComplete='current-password'
								textContentType='password'
							/>
						) : (
							<Text className='text-body text-tinta-2'>
								{s.profile.deleteNoPassword}
							</Text>
						)}

						<Button
							title={s.profile.deleteMine}
							variant='danger'
							onPress={() => void handleDelete()}
							loading={deleting}
							className='mt-6'
						/>
					</View>
				)}
			</KeyboardScrollView>
		</ScreenBackground>
	)
}
