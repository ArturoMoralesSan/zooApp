import { Home01Icon, StarIcon } from '@hugeicons/core-free-icons'
import { router, useLocalSearchParams } from 'expo-router'
import { useMemo } from 'react'
import { ScrollView, Text } from 'react-native'

import type { Strings } from '@/i18n'
import { useStrings } from '@/hooks/useStrings'
import FixedFooter from '@/components/FixedFooter'
import { PointsEarnedCard } from '@/components/points/PointsEarnedCard'
import { Card } from '@/components/ui/Card'
import { DetailRow } from '@/components/ui/DetailRow'
import { Divider } from '@/components/ui/Divider'
import { ListCard } from '@/components/ui/ListCard'
import { SuccessBanner } from '@/components/ui/SuccessBanner'
import type { Donation, PaymentMethod } from '@/types/donations'
import type { PointsAward } from '@/types/points'
import { formatCurrency } from '@/utils/format'
import { useFixedFooterSpace } from '@/theme/layout'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { useScrolled } from '@/hooks/useScrolled'
import { TopBar } from '@/components/ui/TopBar'

function getPaymentMethod(
	s: Strings,
	method: PaymentMethod | null | undefined,
) {
	return method?.name || method?.code || s.donations.card
}

export default function DonationSuccessScreen() {
	const s = useStrings()
	const { scrolled, onScroll } = useScrolled()
	const footerSpace = useFixedFooterSpace()
	// donations/summary passes the created donation as JSON, plus the amount
	// on its own in case the donation can't be read.
	const params = useLocalSearchParams<{
		donation?: string
		amount?: string
		points?: string
	}>()

	const donation = useMemo<Partial<Donation>>(() => {
		if (params.donation) {
			try {
				const parsed = JSON.parse(params.donation)

				if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
					return parsed as Donation
				}
			} catch {
				// Si el parámetro no es JSON válido, usamos el monto por separado.
			}
		}

		return { amount: params.amount }
	}, [params.donation, params.amount])

	// Missing on older servers, or when it can't be read: no points shown.
	const points = useMemo<PointsAward | null>(() => {
		try {
			return params.points ? (JSON.parse(params.points) as PointsAward) : null
		} catch {
			return null
		}
	}, [params.points])

	const amount = donation.amount ?? params.amount ?? 0

	const donationReference =
		donation.folio ||
		donation.reference ||
		donation.id ||
		s.donations.registered

	const paymentMethod = getPaymentMethod(s, donation.payment_method)

	const handleGoHome = () => {
		router.replace('/')
	}

	return (
		<ScreenBackground>
			<TopBar onBack={() => router.back()} scrolled={scrolled} />

			<ScrollView
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='flex-1'
				contentContainerClassName='px-5 pt-2.5'
				contentContainerStyle={{ paddingBottom: footerSpace }}
				showsVerticalScrollIndicator={false}
			>
				{/* CONFIRMACIÓN DE DONACIÓN */}
				<SuccessBanner
					title={s.donations.successTitle}
					message={s.donations.successMessage}
				/>

				{/* PUNTOS: none under the server's minimum; then it just thanks */}
				{points && (
					<PointsEarnedCard
						points={points}
						subject='donation'
						className='mb-3'
					/>
				)}

				{/* MONTO DONADO Y DETALLE */}
				<Card className='mb-3'>
					<Text className='text-overline text-tinta-2'>
						{s.donations.amountDonated}
					</Text>

					<Text className='mt-1 font-display-x text-[34px] text-bosque'>
						{formatCurrency(s, amount)}
					</Text>

					<Divider />

					<Text className='text-overline mb-1 text-tinta-2'>
						{s.donations.donationDetail}
					</Text>

					<DetailRow
						label={s.donations.donation}
						value={s.donations.contribution}
					/>
					<DetailRow label={s.donations.paymentMethod} value={paymentMethod} />
					<DetailRow
						label={s.donations.folio}
						value={`#${String(donationReference).replace(/^#/, '')}`}
						selectable
					/>
				</Card>

				{/* AGRADECIMIENTO */}
				<ListCard
					tone='hoja'
					icon={StarIcon}
					iconTone='solid'
					title={s.donations.supportCounts}
					description={s.donations.supportCountsMessage}
				/>
			</ScrollView>

			{/* FOOTER FIJO */}
			<FixedFooter
				label={s.donations.confirmed}
				description={s.donations.thanksForContribution}
				amount={formatCurrency(s, amount)}
				buttonTitle={s.donations.goHome}
				buttonIcon={Home01Icon}
				onButtonPress={handleGoHome}
			/>
		</ScreenBackground>
	)
}
