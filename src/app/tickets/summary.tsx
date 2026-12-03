import { Ticket01Icon } from '@hugeicons/core-free-icons'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useMemo, useRef, useState } from 'react'
import { ScrollView, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import FixedFooter from '@/components/FixedFooter'
import { ScreenHeader } from '@/components/ui/TabHeader'

import { useDataRefresh } from '@/hooks/useDataRefresh'
import { checkOffline } from '@/hooks/useNetworkStatus'
import { usePaymentStatus } from '@/hooks/usePaymentStatus'
import {
	redirectIfSignedOut,
	useSessionRedirect,
} from '@/hooks/useSessionRedirect'
import { useTicketTypes } from '@/hooks/useTickets'
import type { TicketSummaryItem, TicketType } from '@/types/tickets'
import { formatCurrency } from '@/utils/format'
import { createOrder } from '@/services/tickets'
import { ApiValidationError, isNetworkError } from '@/services/api'
import { notifyOffline } from '@/services/offline-notice'
import { useFixedFooterSpace } from '@/theme/layout'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { FooterLoadingBar } from '@/components/ui/FooterLoadingBar'
import { Notice } from '@/components/ui/Notice'
import { QueryView } from '@/components/ui/QueryView'
import Toast from '@/components/ui/Toast'
import { PaymentMethodCard } from '@/components/tickets/PaymentMethodCard'
import { SecurePurchaseNotice } from '@/components/tickets/SecurePurchaseNotice'
import { TicketLinesCard } from '@/components/tickets/TicketLinesCard'
import { useScrolled } from '@/hooks/useScrolled'
import { TopBar } from '@/components/ui/TopBar'

type SelectedTicket = {
	ticket_type_id: number
	quantity: number
}

const NO_TICKET_TYPES: TicketType[] = []

export default function TicketSummaryScreen() {
	const s = useStrings()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const footerSpace = useFixedFooterSpace()
	const router = useRouter()

	const params = useLocalSearchParams<{
		items?: string
	}>()

	const ticketTypesQuery = useTicketTypes()
	const ticketTypes = ticketTypesQuery.data ?? NO_TICKET_TYPES
	const { refreshMyTickets, refreshProfile } = useDataRefresh()
	const { ticketsEnabled } = usePaymentStatus()
	const [purchasing, setPurchasing] = useState(false)
	const [paymentError, setPaymentError] = useState<string | null>(null)
	const hidePaymentError = useCallback(() => setPaymentError(null), [])

	useSessionRedirect()

	const selectedTickets = useMemo<SelectedTicket[]>(() => {
		try {
			const parsed = params.items ? JSON.parse(params.items) : []
			return Array.isArray(parsed) ? parsed : []
		} catch {
			return []
		}
	}, [params.items])

	const summary = useMemo<TicketSummaryItem[]>(() => {
		return selectedTickets.flatMap((item) => {
			const ticket = ticketTypes.find((type) => type.id === item.ticket_type_id)

			if (!ticket) return []

			const price = Number(ticket.price)
			const quantity = Math.max(0, Number(item.quantity) || 0)

			return [
				{
					...item,
					quantity,
					ticket,
					subtotal: (Number.isFinite(price) ? price : 0) * quantity,
				},
			]
		})
	}, [selectedTickets, ticketTypes])

	const total = summary.reduce((sum, item) => sum + item.subtotal, 0)

	const totalTickets = summary.reduce((sum, item) => sum + item.quantity, 0)

	// Set synchronously: two taps in the same frame both see the state from
	// the last render, and each would send a payment.
	const submitting = useRef(false)

	const confirmPurchase = async () => {
		if (submitting.current) return

		submitting.current = true

		try {
			await sendPurchase()
		} finally {
			submitting.current = false
		}
	}

	const sendPurchase = async () => {
		// The footer button is disabled while there are no tickets.
		if (summary.length === 0) return

		if (await checkOffline()) {
			notifyOffline(s.tickets.offlinePurchase)
			return
		}

		try {
			setPurchasing(true)

			if (await redirectIfSignedOut()) return

			const order = await createOrder({
				items: summary.map((item) => ({
					ticket_type_id: item.ticket_type_id,
					quantity: item.quantity,
				})),
			})

			void refreshMyTickets()
			// Header and MiZoo show the new total; the points come from the server.
			void refreshProfile()

			router.replace({
				pathname: '/tickets/success',
				params: {
					order: JSON.stringify(order),
				},
			})
		} catch (error) {
			if (isNetworkError(error)) {
				notifyOffline(s.tickets.offlinePurchase)
				return
			}

			setPaymentError(
				error instanceof ApiValidationError
					? error.message
					: s.tickets.checkCard,
			)
		} finally {
			setPurchasing(false)
		}
	}

	return (
		<ScreenBackground>
			{/* BARRA SUPERIOR FIJA */}
			<TopBar
				onBack={() => router.back()}
				title={s.tickets.summaryTitle}
				showTitle={pastTitle}
				scrolled={scrolled}
			/>

			<ScrollView
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='min-h-0 flex-1'
				contentContainerClassName='grow px-5 pt-2'
				contentContainerStyle={{ paddingBottom: footerSpace }}
				showsVerticalScrollIndicator={false}
				bounces
				nestedScrollEnabled
				keyboardShouldPersistTaps='handled'
			>
				<ScreenHeader
					title={s.tickets.summaryTitle}
					subtitle={s.tickets.summarySubtitle}
					onLayout={onTitleLayout}
				/>

				{!ticketsEnabled && (
					<Notice
						tone='info'
						icon={Ticket01Icon}
						title={s.tickets.boxOfficeTitle}
						message={s.tickets.boxOfficeMessage}
						className='mb-4'
					/>
				)}

				<QueryView
					query={ticketTypesQuery}
					loadingMessage={s.tickets.loadingSummary}
					errorTitle={s.tickets.summaryError}
				>
					{() => (
						<>
							{/* DETALLE DE BOLETOS */}
							<TicketLinesCard summary={summary} total={total} />

							{/* MÉTODO DE PAGO */}
							<PaymentMethodCard />

							{/* AVISO DE COMPRA SEGURA */}
							<SecurePurchaseNotice />
						</>
					)}
				</QueryView>

				<View className='h-6' />
			</ScrollView>

			{/* FOOTER FIJO */}
			{purchasing ? (
				<FooterLoadingBar message={s.tickets.processing} />
			) : (
				<FixedFooter
					label={s.tickets.totalToPay}
					description={s.tickets.selectedCount(totalTickets)}
					amount={formatCurrency(s, total)}
					buttonTitle={s.tickets.acceptAndBuy}
					onButtonPress={confirmPurchase}
					disabled={summary.length === 0 || !ticketsEnabled}
				/>
			)}

			<Toast
				visible={paymentError !== null}
				type='error'
				title={s.tickets.paymentFailed}
				message={paymentError ?? ''}
				onHide={hidePaymentError}
			/>
		</ScreenBackground>
	)
}
