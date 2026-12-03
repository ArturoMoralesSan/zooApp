import {
	HeartAddIcon,
	HeartIcon,
	ShieldCheckIcon,
} from '@hugeicons/core-free-icons'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useMemo, useRef, useState } from 'react'
import { ScrollView, Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import FixedFooter from '@/components/FixedFooter'
import { Card } from '@/components/ui/Card'
import { DetailRow } from '@/components/ui/DetailRow'
import { Divider } from '@/components/ui/Divider'
import { IconBox } from '@/components/ui/IconBox'
import { ListCard } from '@/components/ui/ListCard'
import { Notice } from '@/components/ui/Notice'
import { ScreenHeader } from '@/components/ui/TabHeader'
import { useDataRefresh } from '@/hooks/useDataRefresh'
import { checkOffline } from '@/hooks/useNetworkStatus'
import { usePaymentStatus } from '@/hooks/usePaymentStatus'
import { redirectIfSignedOut } from '@/hooks/useSessionRedirect'

import { formatCurrency } from '@/utils/format'
import { createDonation } from '@/services/donations'
import { ApiValidationError, isNetworkError } from '@/services/api'
import { notifyOffline } from '@/services/offline-notice'
import { useFixedFooterSpace } from '@/theme/layout'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { FooterLoadingBar } from '@/components/ui/FooterLoadingBar'
import Toast from '@/components/ui/Toast'
import { useScrolled } from '@/hooks/useScrolled'
import { TopBar } from '@/components/ui/TopBar'

export default function DonationsSummaryScreen() {
	const s = useStrings()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const footerSpace = useFixedFooterSpace()
	const router = useRouter()

	const params = useLocalSearchParams<{
		amount?: string
	}>()

	const [loading, setLoading] = useState(false)
	// Inline for the amount check; a failed payment uses the A-43 toast.
	const [error, setError] = useState<string | null>(null)
	const [paymentError, setPaymentError] = useState<string | null>(null)
	const hidePaymentError = useCallback(() => setPaymentError(null), [])

	const amount = useMemo(() => {
		const value = Number(String(params.amount ?? '0').replace(',', '.'))

		if (!Number.isFinite(value) || value < 0) {
			return 0
		}

		return value
	}, [params.amount])

	const { refreshDonations, refreshProfile } = useDataRefresh()
	const { donationsEnabled } = usePaymentStatus()

	// Set synchronously: two taps in the same frame both see the state from
	// the last render, and each would send a payment.
	const submitting = useRef(false)

	const confirmDonation = async () => {
		if (submitting.current) return

		submitting.current = true

		try {
			await sendDonation()
		} finally {
			submitting.current = false
		}
	}

	const sendDonation = async () => {
		if (amount < 10) {
			setError(s.donations.belowMinimum)
			return
		}

		setError(null)

		if (await checkOffline()) {
			notifyOffline(s.donations.offline)
			return
		}

		setLoading(true)

		try {
			if (await redirectIfSignedOut()) return

			const { donation, points } = await createDonation({
				amount: Number(amount.toFixed(2)),
			})

			void refreshDonations()
			// Header and MiZoo show the new total; the points come from the server.
			void refreshProfile()

			router.replace({
				pathname: '/donations/success',
				params: {
					amount: String(donation.amount ?? amount),
					donation: JSON.stringify(donation),
					...(points ? { points: JSON.stringify(points) } : {}),
				},
			})
		} catch (err: unknown) {
			if (isNetworkError(err)) {
				notifyOffline(s.donations.offline)
				return
			}

			setPaymentError(
				err instanceof ApiValidationError ? err.message : s.donations.checkCard,
			)
		} finally {
			setLoading(false)
		}
	}

	return (
		<ScreenBackground>
			{/* BARRA SUPERIOR FIJA */}
			<TopBar
				onBack={() => router.back()}
				title={s.donations.summaryTitle}
				showTitle={pastTitle}
				scrolled={scrolled}
			/>

			<ScrollView
				onScroll={onScroll}
				scrollEventThrottle={16}
				showsVerticalScrollIndicator={false}
				contentContainerClassName='px-5 pt-2'
				contentContainerStyle={{ paddingBottom: footerSpace }}
				keyboardShouldPersistTaps='handled'
			>
				<ScreenHeader
					title={s.donations.summaryTitle}
					subtitle={s.donations.summarySubtitle}
					onLayout={onTitleLayout}
				/>

				{!donationsEnabled && (
					<Notice
						tone='info'
						title={s.donations.unavailableTitle}
						message={s.donations.unavailableMessage}
						className='mb-4'
					/>
				)}

				{/* DONACIÓN Y DETALLE DEL PAGO */}
				<Card className='mb-3'>
					<View className='flex-row items-center gap-3'>
						<IconBox icon={HeartAddIcon} />

						<View className='min-w-0 flex-1'>
							<Text className='text-h3 text-tinta'>{s.donations.donation}</Text>

							<Text className='text-meta mt-1'>{s.donations.forTheZoo}</Text>
						</View>
					</View>

					<Divider />

					<Text className='text-overline mb-1 text-tinta-2'>
						{s.donations.paymentDetail}
					</Text>

					<DetailRow
						label={s.donations.voluntary}
						value={formatCurrency(s, amount)}
						emphasis
					/>
					<DetailRow
						label={s.donations.paymentMethod}
						value={s.donations.card}
					/>
				</Card>

				{/* PAGO SEGURO */}
				<ListCard
					tone='hoja'
					icon={ShieldCheckIcon}
					iconTone='solid'
					title={s.donations.securePayment}
					description={s.donations.securePaymentMessage}
					className='mb-3'
				/>

				{/* AGRADECIMIENTO */}
				<Notice
					tone='warning'
					icon={HeartIcon}
					title={s.donations.thanksTitle}
					message={s.donations.thanksMessage}
				/>

				{/* MONTO INVÁLIDO */}
				{error && (
					<Notice
						tone='error'
						title={s.donations.checkAmount}
						message={error}
						className='mt-3'
					/>
				)}

				<View className='h-10' />
			</ScrollView>

			{/* FOOTER FIJO */}
			{loading ? (
				<FooterLoadingBar message={s.donations.registering} />
			) : (
				<FixedFooter
					label={s.donations.totalToDonate}
					description={s.donations.includesAll}
					amount={formatCurrency(s, amount)}
					buttonTitle={s.donations.confirm}
					onButtonPress={confirmDonation}
					disabled={amount < 10 || !donationsEnabled}
				/>
			)}

			<Toast
				visible={paymentError !== null}
				type='error'
				title={s.donations.paymentFailed}
				message={paymentError ?? ''}
				onHide={hidePaymentError}
			/>
		</ScreenBackground>
	)
}
