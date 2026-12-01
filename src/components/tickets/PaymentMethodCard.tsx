import { useStrings } from '@/hooks/useStrings'
import { ListCard } from '@/components/ui/ListCard'
import { CreditCardIcon } from '@hugeicons/core-free-icons'

export function PaymentMethodCard() {
	const s = useStrings()
	return (
		<ListCard
			icon={CreditCardIcon}
			title={s.tickets.paymentMethod}
			description={s.tickets.paymentMethodCard}
			className='mb-3'
		/>
	)
}
