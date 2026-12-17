import {
	DeliveryBox01Icon,
	DeliveryTruck01Icon,
	PackageDeliveredIcon,
} from '@hugeicons/core-free-icons'
import { router } from 'expo-router'
import { useState } from 'react'
import { Alert } from 'react-native'

import { type ToastType } from '@/components/ui/Toast'
import { ListCard } from '@/components/ui/ListCard'
import { useDataRefresh } from '@/hooks/useDataRefresh'
import { checkOffline } from '@/hooks/useNetworkStatus'
import { useStrings } from '@/hooks/useStrings'
import { ApiError, isNetworkError } from '@/services/api'
import { requestDiplomaShipping } from '@/services/diploma'
import { notifyOffline } from '@/services/offline-notice'
import type { DiplomaShipping, DiplomaShippingRefusal } from '@/types/diploma'
import type { UserProfile } from '@/types/user'

type DiplomaShippingCardProps = {
	shipping: DiplomaShipping
	// The saved address, shown before confirming.
	profile: UserProfile | null | undefined
	onToast: (toast: { type: ToastType; title: string; message: string }) => void
}

// "Recibir mi diploma en casa", under "Reclamar mi diploma": asks the zoo to
// mail the printed diploma to the profile's address, then shows the request.
export function DiplomaShippingCard({
	shipping,
	profile,
	onToast,
}: DiplomaShippingCardProps) {
	const s = useStrings()
	const { refreshDiploma } = useDataRefresh()
	const [sending, setSending] = useState(false)
	const request = shipping.request

	const send = async () => {
		if (await checkOffline()) {
			notifyOffline(s.explore.shippingOffline)
			return
		}

		setSending(true)

		try {
			await requestDiplomaShipping()
			onToast({
				type: 'success',
				title: s.explore.shippingRequestedTitle,
				message: s.explore.shippingRequestedMessage,
			})
		} catch (error) {
			if (isNetworkError(error)) {
				notifyOffline(s.explore.shippingOffline)
				return
			}

			const reason =
				error instanceof ApiError
					? (error.data as { reason?: DiplomaShippingRefusal } | undefined)
							?.reason
					: undefined

			if (reason === 'address_required') {
				router.push('/profile')
				return
			}

			onToast({
				type: 'error',
				title: s.explore.shippingTitle,
				message:
					error instanceof Error ? error.message : s.explore.shippingFailed,
			})
		} finally {
			setSending(false)
			// Shows the request, or hides the option if it no longer applies.
			void refreshDiploma()
		}
	}

	const confirm = () => {
		Alert.alert(
			s.explore.shippingConfirmTitle,
			s.explore.shippingConfirmMessage(
				profile?.address ?? '',
				profile?.postal_code ?? '',
			),
			[
				{ text: s.explore.cancel, style: 'cancel' },
				{ text: s.explore.shippingConfirm, onPress: () => void send() },
			],
		)
	}

	if (request?.status === 'shipped') {
		return (
			<ListCard
				className='mb-3'
				icon={PackageDeliveredIcon}
				title={s.explore.shippingShippedTitle}
				description={
					request.tracking_number
						? s.explore.shippingTracking(request.tracking_number)
						: s.explore.shippingShippedDescription
				}
				showChevron={false}
			/>
		)
	}

	if (request) {
		return (
			<ListCard
				className='mb-3'
				icon={DeliveryTruck01Icon}
				title={s.explore.shippingPendingTitle}
				description={s.explore.shippingPendingDescription(
					request.address,
					request.postal_code,
				)}
				showChevron={false}
			/>
		)
	}

	return (
		<ListCard
			className='mb-3'
			icon={DeliveryBox01Icon}
			title={sending ? s.explore.shippingSending : s.explore.shippingTitle}
			description={
				shipping.address_complete
					? s.explore.shippingDescription
					: s.explore.shippingNeedsAddress
			}
			// Without an address, Perfil is where it's added. No handler while
			// sending, so it can't be pressed twice.
			onPress={
				sending
					? undefined
					: shipping.can_request
						? confirm
						: () => router.push('/profile')
			}
		/>
	)
}
