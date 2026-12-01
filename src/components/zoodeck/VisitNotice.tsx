import { Location01Icon } from '@hugeicons/core-free-icons'

import { useStrings } from '@/hooks/useStrings'
import { Notice } from '@/components/ui/Notice'
import { TextLink } from '@/components/ui/TextLink'
import type { VisitReason } from '@/types/map'

type VisitNoticeProps = {
	reason: VisitReason
	onAllowLocation: () => void
	onBuyTicket: () => void
	// A fresh fix: GPS near the fence can read as outside for a moment.
	onRetryLocation: () => void
}

// Why no duel can start right now (A-17), with the way out when there is one.
export function VisitNotice({
	reason,
	onAllowLocation,
	onBuyTicket,
	onRetryLocation,
}: VisitNoticeProps) {
	const s = useStrings()
	return (
		<Notice
			tone='warning'
			title={s.duel.visit[reason].title}
			message={s.duel.visit[reason].message}
			icon={reason === 'outside_zoo' ? Location01Icon : undefined}
		>
			{reason === 'location_required' && (
				<TextLink label={s.duel.allowLocation} onPress={onAllowLocation} />
			)}
			{reason === 'no_ticket' && (
				<TextLink label={s.duel.buyTicket} onPress={onBuyTicket} />
			)}
			{reason === 'outside_zoo' && (
				<TextLink label={s.duel.retryLocation} onPress={onRetryLocation} />
			)}
		</Notice>
	)
}
