import { UserGroupIcon } from '@hugeicons/core-free-icons'

import { useStrings } from '@/hooks/useStrings'
import Toast from '@/components/ui/Toast'

type SeasonDismissedToastProps = {
	visible: boolean
	onHide: () => void
}

// After closing the season banner on a tab other than MiZoo: the details
// stay in MiZoo's level card. MiZoo's tab icon, so it's easy to spot.
export function SeasonDismissedToast({
	visible,
	onHide,
}: SeasonDismissedToastProps) {
	const s = useStrings()
	return (
		<Toast
			visible={visible}
			icon={UserGroupIcon}
			title={s.points.noticeClosedTitle}
			message={s.points.noticeClosedMessage}
			onHide={onHide}
		/>
	)
}
