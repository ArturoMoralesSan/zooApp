import { useStrings } from '@/hooks/useStrings'
import Toast, { type ToastType } from '@/components/ui/Toast'
import type { FormErrors } from '@/types/profile'
import { PersonalDataSection } from '@/components/profile/PersonalDataSection'
import { PrivacySection } from '@/components/profile/PrivacySection'
import { ProfileProgress } from '@/components/profile/ProfileProgress'
import { ProfileHeader } from '@/components/profile/ProfileHeader'
import { ApiValidationError, isNetworkError } from '@/services/api'
import { notifyOffline } from '@/services/offline-notice'
import { checkOffline } from '@/hooks/useNetworkStatus'
import { useDataRefresh } from '@/hooks/useDataRefresh'
import { redirectIfSignedOut } from '@/hooks/useSessionRedirect'
import { type User } from '@/services/auth'
import type { ConsentKey } from '@/types/user'
import * as FileSystem from 'expo-file-system'
import * as ImagePicker from 'expo-image-picker'
import { useCallback, useState } from 'react'
import { Alert, Animated, View } from 'react-native'
import { updateAvatar, updateProfile } from '@/services/profile'
import {
	formatDateForApi,
	formatDateForApp,
	formatDateForDisplay,
} from '@/utils/date'
import { getAvatarUrl } from '@/utils/profile'
import { validatePostalCode } from '@/utils/auth'
import { useScrollBottomSpace } from '@/theme/layout'
import { KeyboardScrollView } from '@/components/ui/KeyboardScrollView'
import { TopBar } from '@/components/ui/TopBar'
import { useScrolled } from '@/hooks/useScrolled'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ScreenStatusBar } from '@/components/ui/ScreenStatusBar'

type ToastState = {
	visible: boolean
	title?: string
	message: string
	type: ToastType
}

type ProfileFormProps = {
	initialUser: User
}

// Keyed by user id in ProfileScreen, so the form state starts from the
// loaded profile without copying it in an effect.
export function ProfileForm({ initialUser }: ProfileFormProps) {
	const s = useStrings()
	const bottomSpace = useScrollBottomSpace(0)
	const { refreshProfile } = useDataRefresh()

	const [saving, setSaving] = useState(false)
	const [uploadingAvatar, setUploadingAvatar] = useState(false)

	const [user, setUser] = useState<User>(initialUser)

	const [name, setName] = useState(initialUser?.name || '')
	const [email, setEmail] = useState(initialUser?.email || '')
	const [phone, setPhone] = useState(initialUser?.profile?.phone || '')
	const [birthDate, setBirthDate] = useState(
		formatDateForApp(initialUser?.profile?.birth_date),
	)
	const [city, setCity] = useState(initialUser?.profile?.city || '')
	const [country, setCountry] = useState(initialUser?.profile?.country || '')
	const [address, setAddress] = useState(initialUser?.profile?.address || '')
	const [postalCode, setPostalCode] = useState(
		initialUser?.profile?.postal_code || '',
	)

	const [consents, setConsents] = useState({
		marketing_consent: initialUser.consents?.marketing_consent ?? false,
		statistics_consent: initialUser.consents?.statistics_consent ?? false,
	})
	const [savingConsent, setSavingConsent] = useState<ConsentKey | null>(null)

	const [showDatePicker, setShowDatePicker] = useState(false)
	const [errors, setErrors] = useState<FormErrors>({})

	const [toast, setToast] = useState<ToastState>({
		visible: false,
		message: '',
		type: 'success',
	})

	const [scrollY] = useState(() => new Animated.Value(0))

	const showToast = useCallback(
		(message: string, type: ToastType = 'success', title?: string) => {
			setToast({
				visible: true,
				title,
				message,
				type,
			})
		},
		[],
	)

	const clearFieldError = (field: keyof FormErrors) => {
		setErrors((current) => ({
			...current,
			[field]: undefined,
		}))
	}

	const handleDateChange = (_event: unknown, selectedDate?: Date) => {
		setShowDatePicker(false)

		if (!selectedDate) return

		setBirthDate(formatDateForDisplay(selectedDate))
		clearFieldError('birth_date')
	}

	const handleSave = async () => {
		const newErrors: FormErrors = {}

		if (!name.trim()) {
			newErrors.name = s.profile.nameRequired
		}

		if (!email.trim()) {
			newErrors.email = s.profile.emailRequired
		}

		const postalCodeError = validatePostalCode(s, postalCode)

		if (postalCodeError) {
			newErrors.postal_code = postalCodeError
		}

		if (Object.keys(newErrors).length > 0) {
			setErrors(newErrors)
			showToast(s.profile.checkFields, 'warning')
			return
		}

		if (await checkOffline()) {
			notifyOffline(s.profile.offlineSave)
			return
		}

		try {
			setSaving(true)
			setErrors({})

			if (await redirectIfSignedOut()) return

			const response = await updateProfile({
				name: name.trim(),
				email: email.trim(),
				phone: phone.trim() || null,
				birth_date: formatDateForApi(birthDate),
				city: city.trim() || null,
				country: country.trim() || null,
				address: address.trim() || null,
				postal_code: postalCode.trim() || null,
			})

			setUser(response.user)
			setName(response.user.name || '')
			setEmail(response.user.email || '')
			setPhone(response.user.profile?.phone || '')
			setBirthDate(formatDateForApp(response.user.profile?.birth_date))
			setCity(response.user.profile?.city || '')
			setCountry(response.user.profile?.country || '')
			setAddress(response.user.profile?.address || '')
			setPostalCode(response.user.profile?.postal_code || '')

			void refreshProfile(response.user)

			showToast(s.profile.savedMessage, 'success', s.profile.savedTitle)
		} catch (error) {
			if (error instanceof ApiValidationError) {
				const validationErrors: FormErrors = {}

				Object.entries(error.errors).forEach(([field, messages]) => {
					if (
						[
							'name',
							'email',
							'phone',
							'birth_date',
							'city',
							'country',
							'address',
							'postal_code',
						].includes(field)
					) {
						validationErrors[field as keyof FormErrors] = messages[0]
					}
				})

				setErrors(validationErrors)
				showToast(error.message || s.common.apiInvalidData, 'warning')
				return
			}

			if (isNetworkError(error)) {
				notifyOffline(s.profile.offlineSave)
				return
			}

			showToast(
				error instanceof Error ? error.message : s.profile.tryAgainLater,
				'error',
				s.profile.saveFailed,
			)
		} finally {
			setSaving(false)
		}
	}

	// Saves on its own, right away. PUT /profile needs the whole profile and
	// clears what it doesn't get, so it sends the profile as the server last
	// returned it: unsaved edits in the form stay unsaved.
	const handleConsentChange = async (key: ConsentKey, value: boolean) => {
		if (await checkOffline()) {
			notifyOffline(s.profile.offlineSave)
			return
		}

		const previous = consents[key]
		setConsents((current) => ({ ...current, [key]: value }))
		setSavingConsent(key)

		try {
			if (await redirectIfSignedOut()) {
				setConsents((current) => ({ ...current, [key]: previous }))
				return
			}

			const response = await updateProfile({
				name: user.name,
				email: user.email,
				phone: user.profile?.phone ?? null,
				birth_date: user.profile?.birth_date ?? null,
				city: user.profile?.city ?? null,
				country: user.profile?.country ?? null,
				address: user.profile?.address ?? null,
				postal_code: user.profile?.postal_code ?? null,
				[key]: value,
			})

			setUser(response.user)
			setConsents((current) => ({
				...current,
				[key]: response.user.consents?.[key] ?? value,
			}))
			void refreshProfile(response.user)
		} catch (error) {
			setConsents((current) => ({ ...current, [key]: previous }))

			if (isNetworkError(error)) {
				notifyOffline(s.profile.offlineSave)
				return
			}

			showToast(
				error instanceof Error ? error.message : s.profile.tryAgainLater,
				'error',
				s.profile.consentFailed,
			)
		} finally {
			setSavingConsent(null)
		}
	}

	const uploadAvatar = async (asset: ImagePicker.ImagePickerAsset) => {
		if (await checkOffline()) {
			notifyOffline(s.profile.offlineSave)
			return
		}

		try {
			setUploadingAvatar(true)

			if (await redirectIfSignedOut()) return

			const file = new FileSystem.File(asset.uri)

			if (!file.exists) {
				throw new Error(s.profile.imageUnavailable)
			}

			const avatarResponse = await updateAvatar(file as unknown as Blob)
			setUser(avatarResponse.user)
			void refreshProfile(avatarResponse.user)

			showToast(
				avatarResponse.message || s.profile.photoUpdatedMessage,
				'success',
				s.profile.photoUpdatedTitle,
			)
		} catch (error) {
			if (isNetworkError(error)) {
				notifyOffline(s.profile.offlineSave)
				return
			}

			showToast(
				error instanceof Error ? error.message : s.profile.tryAgainLater,
				'error',
				s.profile.photoFailed,
			)
		} finally {
			setUploadingAvatar(false)
		}
	}

	const handlePickAvatar = async () => {
		try {
			const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()

			if (!permission.granted) {
				showToast(s.profile.photoPermission, 'warning')
				return
			}

			const result = await ImagePicker.launchImageLibraryAsync({
				mediaTypes: ['images'],
				allowsEditing: true,
				aspect: [1, 1],
				quality: 0.85,
				allowsMultipleSelection: false,
			})

			if (result.canceled || !result.assets?.length) return

			const asset = result.assets[0]

			Alert.alert(s.profile.updatePhoto, s.profile.updatePhotoConfirm, [
				{ text: s.profile.cancel, style: 'cancel' },
				{
					text: s.profile.accept,
					onPress: () => {
						void uploadAvatar(asset)
					},
				},
			])
		} catch (error) {
			showToast(
				error instanceof Error ? error.message : s.profile.pickFailed,
				'error',
			)
		}
	}

	const avatarUrl = getAvatarUrl(user?.profile?.avatar)
	const points = user?.gamification?.points ?? user?.points ?? 0

	const currentLevel =
		user?.gamification?.current_level?.name ||
		user?.level?.name ||
		s.profile.noLevel

	const progress = Math.min(100, Math.max(0, user?.gamification?.progress ?? 0))
	const pointsToNextLevel = user?.gamification?.points_to_next_level ?? 0
	const nextLevel = user?.gamification?.next_level?.name || ''

	const coverHeight = scrollY.interpolate({
		inputRange: [0, 180],
		outputRange: [300, 145],
		extrapolate: 'clamp',
	})

	const avatarScale = scrollY.interpolate({
		inputRange: [0, 180],
		outputRange: [1, 0.72],
		extrapolate: 'clamp',
	})

	const avatarTranslateY = scrollY.interpolate({
		inputRange: [0, 180],
		outputRange: [0, -72],
		extrapolate: 'clamp',
	})

	const nameTranslateY = scrollY.interpolate({
		inputRange: [0, 180],
		outputRange: [0, -58],
		extrapolate: 'clamp',
	})

	const emailOpacity = scrollY.interpolate({
		inputRange: [0, 90, 150],
		outputRange: [1, 0.4, 0],
		extrapolate: 'clamp',
	})

	// The cover (300 → 145 over the first 180px) slides under the bar's
	// bottom edge here; from then on the bar is solid with the name.
	const insets = useSafeAreaInsets()
	const { pastTitle: pastCover, onScroll } = useScrolled(
		(300 - (insets.top + 56)) / (1 + 155 / 180),
	)

	const progressMarginTop = scrollY.interpolate({
		inputRange: [0, 180],
		outputRange: [-30, -100],
		extrapolate: 'clamp',
	})

	return (
		<View className='flex-1 bg-blanco'>
			<Toast
				visible={toast.visible}
				title={toast.title}
				message={toast.message}
				type={toast.type}
				onHide={() =>
					setToast((current) => ({
						...current,
						visible: false,
					}))
				}
			/>

			{/* Light icons over the jungle cover, dark once the bar is white */}
			<ScreenStatusBar style={pastCover ? 'dark' : 'light'} />

			<TopBar
				overlay
				onBack={() => router.back()}
				title={user?.name ?? s.profile.title}
				showTitle={pastCover}
				scrolled={pastCover}
			/>

			<KeyboardScrollView
				className='flex-1'
				contentContainerStyle={{ paddingBottom: bottomSpace }}
				onScroll={Animated.event(
					[
						{
							nativeEvent: {
								contentOffset: { y: scrollY },
							},
						},
					],
					{ useNativeDriver: false, listener: onScroll },
				)}
			>
				{/* HEADER */}
				<ProfileHeader
					coverHeight={coverHeight}
					avatarScale={avatarScale}
					avatarTranslateY={avatarTranslateY}
					nameTranslateY={nameTranslateY}
					emailOpacity={emailOpacity}
					avatarUrl={avatarUrl}
					user={user}
					uploadingAvatar={uploadingAvatar}
					onPickAvatar={handlePickAvatar}
				/>

				{/* PROGRESO */}
				<ProfileProgress
					progressMarginTop={progressMarginTop}
					user={user}
					points={points}
					currentLevel={currentLevel}
					progress={progress}
					pointsToNextLevel={pointsToNextLevel}
					nextLevel={nextLevel}
				/>

				{/* DATOS PERSONALES */}
				<PersonalDataSection
					name={name}
					email={email}
					phone={phone}
					birthDate={birthDate}
					city={city}
					country={country}
					address={address}
					postalCode={postalCode}
					setName={setName}
					setEmail={setEmail}
					setPhone={setPhone}
					setCity={setCity}
					setCountry={setCountry}
					setAddress={setAddress}
					setPostalCode={setPostalCode}
					errors={errors}
					clearFieldError={clearFieldError}
					showDatePicker={showDatePicker}
					setShowDatePicker={setShowDatePicker}
					onDateChange={handleDateChange}
					saving={saving}
					onSave={handleSave}
				/>

				{/* PRIVACIDAD */}
				<PrivacySection
					marketing={consents.marketing_consent}
					statistics={consents.statistics_consent}
					savingConsent={savingConsent}
					onConsentChange={(key, value) => void handleConsentChange(key, value)}
					onDeleteAccount={() => router.push('/profile/delete-account')}
				/>
			</KeyboardScrollView>
		</View>
	)
}
