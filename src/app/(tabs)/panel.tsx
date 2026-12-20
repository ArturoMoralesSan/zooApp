import {
	DiplomaIcon,
	HeartIcon,
	InformationCircleIcon,
	QrCodeIcon,
	QrCodeScanIcon,
	Settings01Icon,
	Ticket01Icon,
} from '@hugeicons/core-free-icons'
import { router } from 'expo-router'
import { useCallback, useState } from 'react'

import { Alert, ScrollView, Text, View } from 'react-native'

import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useStrings } from '@/hooks/useStrings'
import { ListCard } from '@/components/ui/ListCard'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { TabHeader } from '@/components/ui/TabHeader'
import Toast, { type ToastType } from '@/components/ui/Toast'
import { checkOffline, useNetworkStatus } from '@/hooks/useNetworkStatus'
import { useDataRefresh } from '@/hooks/useDataRefresh'
import { useDiplomaStatus } from '@/hooks/useDiplomaStatus'
import { usePaymentStatus } from '@/hooks/usePaymentStatus'
import { downloadDiploma, shareDiploma } from '@/services/diploma'
import { useProfile } from '@/hooks/useProfile'
import { useTicketScannerAccess } from '@/hooks/useTicketScannerAccess'
import { isNetworkError } from '@/services/api'
import { notifyOffline } from '@/services/offline-notice'
import { useSessionRedirect } from '@/hooks/useSessionRedirect'
import { useAuth } from '@/contexts/AuthContext'
import { getTabBarExtraSpace } from '@/theme/layout'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { DiplomaShippingCard } from '@/components/panel/DiplomaShippingCard'
import { LogoutCard } from '@/components/panel/LogoutCard'
import { PanelQrModal } from '@/components/panel/PanelQrModal'
import { getInitials } from '@/utils/profile'
import { useScrolled } from '@/hooks/useScrolled'

function getAvatarUrl(avatar?: string | null): string | null {
	if (!avatar) return null

	if (avatar.startsWith('https://') || avatar.startsWith('http://')) {
		return avatar
	}

	const apiUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '')

	if (!apiUrl) return null

	const baseUrl = apiUrl.replace(/\/api$/, '')
	const imagePath = avatar.replace(/^\/?storage\//, '').replace(/^\/+/, '')

	return `${baseUrl}/storage/${imagePath}`
}

export default function Panel() {
	const s = useStrings()
	const { scrolled, onScroll } = useScrolled()
	const insets = useSafeAreaInsets()

	const { logout } = useAuth()

	const [loggingOut, setLoggingOut] = useState(false)
	const [showQr, setShowQr] = useState(false)
	const [toast, setToast] = useState<{
		type: ToastType
		title: string
		message: string
	} | null>(null)
	const hideToast = useCallback(() => setToast(null), [])

	const { data: profile, error: profileError } = useProfile()
	// A failed refresh keeps the last profile (saved on the phone too), so
	// the QR still opens offline. Never loaded: the generic texts.
	const user = profile ?? null

	const { isOffline } = useNetworkStatus()

	// "Mis donaciones" shows only while the server allows donating.
	const { donationsEnabled } = usePaymentStatus()

	// Only for the accounts that take tickets at the gates.
	const { data: scannerAccess } = useTicketScannerAccess()

	// The diploma shows only once the visitor has earned it (enough level or
	// donations); while the status loads or fails it stays hidden.
	const { data: diploma } = useDiplomaStatus()
	const canClaimDiploma = diploma?.enabled === true && diploma.eligible
	const { refreshDiploma } = useDataRefresh()
	const [downloadingDiploma, setDownloadingDiploma] = useState(false)

	useSessionRedirect()

	const handleDiploma = async () => {
		if (await checkOffline()) {
			notifyOffline(s.explore.diplomaOffline)
			return
		}

		setDownloadingDiploma(true)

		try {
			await shareDiploma(await downloadDiploma())
		} catch {
			setToast({
				type: 'error',
				title: s.explore.diplomaTitle,
				message: s.explore.diplomaFailed,
			})
			// It may have been turned off or no longer apply: hide it if so.
			void refreshDiploma()
		} finally {
			setDownloadingDiploma(false)
		}
	}

	const handleShowQr = () => {
		if (!user?.qr_token && (isOffline || isNetworkError(profileError))) {
			notifyOffline(s.explore.qrOffline)
			return
		}

		if (!user?.qr_token) {
			setToast({
				type: 'error',
				title: s.explore.qrTitle,
				message: s.explore.qrFailed,
			})
			return
		}

		setShowQr(true)
	}

	const handleLogout = () => {
		Alert.alert(s.explore.logout, s.explore.logoutConfirm, [
			{
				text: s.explore.cancel,
				style: 'cancel',
			},
			{
				text: s.explore.logout,
				style: 'destructive',
				onPress: () => {
					void performLogout()
				},
			},
		])
	}

	const performLogout = async () => {
		try {
			setLoggingOut(true)
			await logout()
			router.replace('/login')
		} catch {
			router.replace('/login')
		} finally {
			setLoggingOut(false)
		}
	}

	const avatarUrl = getAvatarUrl(user?.profile?.avatar)

	return (
		<ScreenBackground>
			{/* ENCABEZADO FIJO */}
			<TabHeader scrolled={scrolled} title={s.explore.tabs.panel} />

			<ScrollView
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='flex-1'
				contentContainerClassName='px-5 pt-2'
				contentContainerStyle={{
					paddingBottom: 120 + getTabBarExtraSpace(insets.bottom),
				}}
				showsVerticalScrollIndicator={false}
			>
				{/* TARJETA DE PERFIL */}

				<View>
					<ListCard
						className='mb-3'
						avatarUrl={avatarUrl}
						avatarInitials={getInitials(user?.name)}
						title={user?.name ?? s.explore.myAccount}
						description={user?.email ?? s.explore.seeProfileData}
						onPress={() => router.push('/profile')}
						showChevron
					>
						{/* One-off: A-07's "Ver perfil" link under the email, aligned
						    with the text (16 padding + 56 avatar + 12 gap). */}
						<Text className='-mt-3 pl-[68px] font-sans-bold text-[14px] text-esmeralda underline'>
							{s.explore.seeProfile}
						</Text>
					</ListCard>
				</View>

				{/* PERSONAL DEL ZOOLÓGICO */}

				{scannerAccess?.can_validate && (
					<View className='mt-6'>
						<SectionTitle title={s.tickets.scanner.section} />

						<ListCard
							className='mb-3'
							tone='hoja'
							icon={QrCodeScanIcon}
							title={s.tickets.scanner.title}
							description={s.tickets.scanner.description}
							onPress={() => router.push('/tickets/scanner')}
						/>
					</View>
				)}

				{/* MI CUENTA */}

				<View className='mt-6'>
					<SectionTitle title={s.explore.myAccount} />

					<ListCard
						className='mb-3'
						icon={QrCodeIcon}
						title={s.explore.myQr}
						description={s.explore.myQrDescription}
						onPress={handleShowQr}
					/>

					{canClaimDiploma && (
						<ListCard
							className='mb-3'
							tone='hoja'
							icon={DiplomaIcon}
							title={
								downloadingDiploma
									? s.explore.diplomaDownloading
									: s.explore.diplomaTitle
							}
							description={s.explore.diplomaDescription}
							// No handler while downloading, so it can't be pressed twice.
							onPress={
								downloadingDiploma ? undefined : () => void handleDiploma()
							}
						/>
					)}

					{/* Printed diploma by mail: only on servers that offer it. */}
					{canClaimDiploma && diploma.shipping && (
						<DiplomaShippingCard
							shipping={diploma.shipping}
							profile={user?.profile}
							onToast={setToast}
						/>
					)}
				</View>

				{/* MI ACTIVIDAD */}

				<View className='mt-6'>
					<SectionTitle title={s.explore.myActivity} />

					<ListCard
						className='mb-3'
						icon={Ticket01Icon}
						title={s.tickets.myTickets}
						description={s.explore.myTicketsDescription}
						onPress={() => router.push('/tickets/my-tickets')}
					/>

					{donationsEnabled && (
						<ListCard
							className='mb-3'
							icon={HeartIcon}
							title={s.donations.myDonations}
							description={s.explore.myDonationsDescription}
							onPress={() => router.push('/donations/history')}
						/>
					)}
				</View>

				{/* AYUDA */}

				<View className='mt-6'>
					<SectionTitle title={s.explore.help} />

					<ListCard
						className='mb-3'
						icon={Settings01Icon}
						title={s.explore.settings}
						description={s.explore.settingsDescription}
						onPress={() => router.push('/settings')}
					/>

					<ListCard
						className='mb-3'
						icon={InformationCircleIcon}
						title={s.explore.about}
						description={s.explore.aboutDescription}
						onPress={() => router.push('/about')}
					/>
				</View>

				{/* CERRAR SESIÓN */}

				<LogoutCard loggingOut={loggingOut} onLogout={handleLogout} />

				{/* PIE DE PÁGINA */}

				<View className='mt-7 items-center'>
					<Text className='font-sans-x text-[12px] text-tinta'>ZooApp</Text>

					<Text className='text-meta mt-1 text-tinta'>Sahuatoba</Text>
				</View>
			</ScrollView>

			{/* MODAL DEL CÓDIGO QR */}

			<PanelQrModal
				visible={showQr}
				user={user}
				onClose={() => setShowQr(false)}
			/>

			<Toast
				visible={toast !== null}
				type={toast?.type}
				title={toast?.title}
				message={toast?.message ?? ''}
				onHide={hideToast}
			/>
		</ScreenBackground>
	)
}
