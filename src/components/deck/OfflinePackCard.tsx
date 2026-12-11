import { router } from 'expo-router'

import { useStrings } from '@/hooks/useStrings'
import { ListCard } from '@/components/ui/ListCard'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { usePackStatus } from '@/hooks/usePackStatus'
import { getPackSummary } from '@/utils/offlinePack'

type OfflinePackCardProps = {
	className?: string
}

// ZooDeck's "Paquete sin conexión" row: the pack's state in one line, and
// the way into its detail screen. A warning (Aviso) while it needs the
// user, so it isn't missed after the intro modal; quiet once everything is
// on the phone.
export function OfflinePackCard({ className = '' }: OfflinePackCardProps) {
	const s = useStrings()
	const status = usePackStatus()
	const summary = getPackSummary(s, status)

	return (
		<ListCard
			className={className}
			tone={summary.highlighted ? 'aviso' : 'default'}
			icon={summary.icon}
			iconTone={summary.kind === 'noSpace' ? 'danger' : undefined}
			title={s.pack.title}
			description={summary.text}
			onPress={() => router.push('/deck/offline')}
		>
			{summary.kind === 'downloading' ? (
				<ProgressBar
					progress={status.progress}
					size='sm'
					accessibilityLabel={s.pack.packDownload}
				/>
			) : undefined}
		</ListCard>
	)
}
