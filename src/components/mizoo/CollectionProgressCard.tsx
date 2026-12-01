import { Cards01Icon, SwordsIcon } from '@hugeicons/core-free-icons'
import { Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'

type CollectionProgressCardProps = {
	owned: number
	total: number
	// Duels map: where the next card is won.
	onCapture: () => void
	// The whole collection, once there's nothing left to capture.
	onOpenCollection: () => void
}

// MiZoo's ZooDeck summary: how many cards the visitor has, and the one action
// that earns points in v1 (winning a duel).
export function CollectionProgressCard({
	owned,
	total,
	onCapture,
	onOpenCollection,
}: CollectionProgressCardProps) {
	const s = useStrings()
	const complete = total > 0 && owned >= total

	return (
		<Card>
			<View accessible accessibilityLabel={s.mizoo.ownedOfTotal(owned, total)}>
				<View className='flex-row items-end justify-between gap-3'>
					<Text className='text-overline'>{s.mizoo.captured}</Text>
					<Text className='font-display-x text-[20px] text-tinta'>
						{s.mizoo.ownedShort(owned, total)}
					</Text>
				</View>

				<ProgressBar progress={total ? owned / total : 0} className='mt-3' />

				<Text className='text-meta mt-2'>
					{complete ? s.mizoo.complete : s.mizoo.captureMore}
				</Text>
			</View>

			{complete ? (
				<Button
					title={s.mizoo.seeCollection}
					variant='secondary'
					icon={Cards01Icon}
					fullWidth
					onPress={onOpenCollection}
					className='mt-4'
				/>
			) : (
				<Button
					title={s.mizoo.captureNext}
					icon={SwordsIcon}
					fullWidth
					onPress={onCapture}
					className='mt-4'
				/>
			)}
		</Card>
	)
}
