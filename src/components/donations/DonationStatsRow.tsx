import { useStrings } from '@/hooks/useStrings'
import { StatCard } from '@/components/ui/StatCard'
import type { Donation } from '@/types/donations'
import { formatCurrency } from '@/utils/format'
import { View } from 'react-native'

type DonationStatsRowProps = {
	donations: Donation[]
	completedDonations: number
	totalDonated: number
}

export function DonationStatsRow({
	donations,
	completedDonations,
	totalDonated,
}: DonationStatsRowProps) {
	const s = useStrings()
	return (
		<View className='mb-6 w-full flex-row items-stretch gap-3'>
			<StatCard
				layout='stack'
				value={donations.length}
				label={s.donations.stats.donations}
			/>

			<StatCard
				layout='stack'
				value={completedDonations}
				label={s.donations.stats.completed}
			/>

			<StatCard
				layout='stack'
				value={formatCurrency(s, totalDonated)}
				label={s.donations.stats.total}
				fitValue
				className='flex-[1.25]'
			/>
		</View>
	)
}
