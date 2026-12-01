import { Coins02Icon, Crown02Icon } from '@hugeicons/core-free-icons'
import { Animated, Text, View } from 'react-native'

import { formatNumber } from '@/utils/format'
import { useStrings } from '@/hooks/useStrings'
import { SeasonPointsNotice } from '@/components/points/SeasonPointsNotice'
import { Badge } from '@/components/ui/Badge'
import { usePointsReveal } from '@/hooks/usePointsReveal'
import type { PointsAward } from '@/types/points'

type DuelPointsProps = {
	points: PointsAward
}

// A-22: points from the server for the won card. Counts up, then shows the
// new level, below the card so it never covers it.
export function DuelPoints({ points }: DuelPointsProps) {
	const s = useStrings()
	const { awarded, total, level, level_up } = points
	const season = points.season ?? null
	const levelName = level_up ? level?.name : undefined
	const { shown, counted, levelOpacity } = usePointsReveal(awarded, levelName)
	const formatPoints = (value: number) => formatNumber(s, value)

	const summary = [
		awarded > 0 ? s.points.youEarned(formatPoints(awarded)) : null,
		s.points.totalSentence(formatPoints(total)),
		levelName ? s.points.levelUpSentence(levelName) : null,
	]
		.filter(Boolean)
		.join(' ')

	return (
		<View className='w-full items-center gap-3'>
			<View
				accessible
				accessibilityLabel={summary}
				className='items-center gap-2'
			>
				{/* Wrapped: Badge is self-start, the wrapper centers it. */}
				{awarded > 0 && (
					<View>
						<Badge icon={Coins02Icon} label={`+${formatPoints(shown)}`} />
					</View>
				)}

				<Text className='text-meta text-center text-tinta-2'>
					{s.points.total(formatPoints(total))}
				</Text>

				{levelName && counted && (
					<Animated.View style={{ opacity: levelOpacity }}>
						<Badge
							tone='success'
							icon={Crown02Icon}
							label={s.points.levelUp(levelName)}
						/>
					</Animated.View>
				)}
			</View>

			{/* Its own element, read after the points. Shown even at 0 points:
			    it explains why none were given. */}
			{season && (
				<SeasonPointsNotice season={season} awarded={awarded} subject='card' />
			)}
		</View>
	)
}
