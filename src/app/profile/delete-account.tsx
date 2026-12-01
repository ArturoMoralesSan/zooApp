import { LockPasswordIcon } from '@hugeicons/core-free-icons'
import { router } from 'expo-router'
import { useState } from 'react'
import { Text, View } from 'react-native'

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

const OFFLINE_DELETE =
	'No eliminamos tu cuenta. Conéctate a internet e inténtalo de nuevo.'

const REMOVED = [
	'Tu perfil, foto y datos personales.',
	'Tus cartas de ZooDeck, duelos, puntos y recompensas.',
	'Tus sesiones abiertas en cualquier teléfono.',
]

type ErrorToast = { title: string; message: string } | null

// Perfil → Eliminar cuenta: the label the public /eliminar-cuenta page
// points to. Permanent: the server deletes everything at once.
export default function DeleteAccountScreen() {
	const { deleteAccount } = useAuth()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const bottomSpace = useScrollBottomSpace(32)

	const [password, setPassword] = useState('')
	const [passwordError, setPasswordError] = useState<string>()
	const [staffMessage, setStaffMessage] = useState<string>()
	const [errorToast, setErrorToast] = useState<ErrorToast>(null)
	const [deleting, setDeleting] = useState(false)

	useSessionRedirect()

	const handleDelete = async () => {
		if (!password) {
			setPasswordError('Escribe tu contraseña para confirmar.')
			return
		}

		if (await checkOffline()) {
			notifyOffline(OFFLINE_DELETE)
			return
		}

		try {
			setDeleting(true)
			setPasswordError(undefined)

			if (await redirectIfSignedOut()) return

			await deleteAccount(password)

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
				notifyOffline(OFFLINE_DELETE)
				return
			}

			if (error instanceof ApiError && error.status === 403) {
				setStaffMessage(error.message)
				return
			}

			setErrorToast(
				error instanceof ApiError && error.status === 429
					? {
							title: 'Demasiados intentos',
							message: 'Espera un minuto e inténtalo de nuevo.',
						}
					: {
							title: 'No se pudo eliminar la cuenta',
							message:
								error instanceof Error
									? error.message
									: 'Inténtalo de nuevo en unos minutos.',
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
				title='Eliminar cuenta'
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
					title='Eliminar cuenta'
					subtitle='Borra tu cuenta de ZooApp y los datos asociados a ella.'
					className='mb-6'
					onLayout={onTitleLayout}
				/>

				<Notice
					tone='warning'
					title='No se puede deshacer'
					message='Tu cuenta se elimina en cuanto confirmes. No podrás recuperarla ni sus datos.'
				/>

				<Card className='mt-4'>
					<Text className='text-h3 text-tinta'>Qué se elimina</Text>

					{REMOVED.map((item) => (
						<Text key={item} className='text-body mt-2 text-tinta-2'>
							{`•  ${item}`}
						</Text>
					))}

					<Text className='text-h3 mt-4 text-tinta'>Qué se conserva</Text>

					<Text className='text-body mt-2 text-tinta-2'>
						Tus compras de entradas y donativos, sin tus datos personales: son
						registros fiscales.
					</Text>
				</Card>

				{staffMessage ? (
					<Notice
						tone='error'
						title='Esta cuenta no se puede eliminar desde la app'
						message={staffMessage}
						className='mt-6'
					/>
				) : (
					<View className='mt-6'>
						<PasswordField
							label='Contraseña'
							icon={LockPasswordIcon}
							value={password}
							placeholder='Tu contraseña'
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

						<Button
							title='Eliminar mi cuenta'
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
