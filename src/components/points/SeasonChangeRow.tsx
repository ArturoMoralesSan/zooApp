import { ArrowDown02Icon, ArrowUp02Icon } from '@hugeicons/core-free-icons'
import { Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { Badge } from '@/components/ui/Badge'
import { formatSeasonPoints, pointChange } from '@/utils/pointSeason'

type SeasonChangeRowProps = {
	label: string
	basePoints: number
	points: number
}

const changes = {
	up: { key: 'up', tone: 'success', icon: ArrowUp02Icon },
	down: { key: 'down', tone: 'pending', icon: ArrowDown02Icon },
} as const

// One rule the season changes: usual points struck through, season points,
// and the direction as a word + arrow (never color alone).
export function SeasonChangeRow({
	label,
	basePoints,
	points,
}: SeasonChangeRowProps) {
	const s = useStrings()
	const change = pointChange(basePoints, points)
	const badge = change === 'same' ? null : changes[change]
	const base = formatSeasonPoints(s, basePoints)
	const now = formatSeasonPoints(s, points)

	return (
		<View
			accessible
			accessibilityLabel={s.points.changeLabel(label, now, base)}
			className='flex-row items-center gap-3'
		>
			<View style={{ flex: 1, minWidth: 0 }}>
				<Text className='text-h3 text-tinta'>{label}</Text>
				<View className='mt-1 flex-row flex-wrap items-baseline gap-x-2'>
					<Text className='text-meta text-apagado line-through'>{base}</Text>
					<Text className='font-sans-bold text-[16px] text-bosque'>{now}</Text>
				</View>
			</View>

			{badge && (
				<Badge
					label={s.points[badge.key]}
					tone={badge.tone}
					icon={badge.icon}
				/>
			)}
		</View>
	)
}
