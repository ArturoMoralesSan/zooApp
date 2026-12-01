import { useStrings } from '@/hooks/useStrings'
import { ListCard } from '@/components/ui/ListCard'
import { SecurityCheckIcon } from '@hugeicons/core-free-icons'

export function SecurePurchaseNotice() {
	const s = useStrings()
	return (
		<ListCard
			tone='hoja'
			icon={SecurityCheckIcon}
			iconTone='solid'
			title={s.tickets.securePurchase}
			description={s.tickets.securePurchaseMessage}
			className='mb-3'
		/>
	)
}
