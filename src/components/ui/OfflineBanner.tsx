import Toast from '@/components/ui/Toast'
import { useNetworkStatus } from '@/hooks/useNetworkStatus'
import { useStrings } from '@/hooks/useStrings'
import { subscribeOffline } from '@/services/offline-notice'
import { useCallback, useEffect, useState } from 'react'

// The A-43 "Sin conexión" toast. Mounted once in the root layout: shows when
// the device goes offline or a request fails for lack of network, and hides
// on its own or as soon as the connection is back.
export function OfflineBanner() {
	const { isOffline } = useNetworkStatus()
	const s = useStrings()
	// `id` changes with every notice so the toast restarts its timer even
	// when it is already showing (e.g. a retry or a blocked write).
	const [notice, setNotice] = useState<{
		message: string | null
		id: number
	} | null>(null)

	const [wasOffline, setWasOffline] = useState(isOffline)

	const hide = useCallback(() => setNotice(null), [])

	// Show on going offline, hide on coming back (state adjusted in render).
	if (wasOffline !== isOffline) {
		setWasOffline(isOffline)
		setNotice(isOffline ? { message: null, id: 0 } : null)
	}

	useEffect(
		() =>
			subscribeOffline((next) =>
				setNotice({ message: next ?? null, id: Date.now() }),
			),
		[],
	)

	return (
		<Toast
			key={notice?.id}
			visible={notice !== null}
			type='warning'
			title={s.common.offlineTitle}
			message={notice?.message ?? s.common.offlineMessage}
			onHide={hide}
		/>
	)
}
