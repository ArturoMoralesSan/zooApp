import { Coins02Icon, Crown02Icon } from '@hugeicons/core-free-icons'
import { Animated, Text, View } from 'react-native'

import { formatNumber } from '@/utils/format'
import { useStrings } from '@/hooks/useStrings'
import { SeasonPointsNotice } from '@/components/points/SeasonPointsNotice'
import { Badge } from '@/components/ui/Badge'
import { IconBox } from '@/components/ui/IconBox'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { usePointsReveal } from '@/hooks/usePointsReveal'
import { useProfile } from '@/hooks/useProfile'
import type { PointsAward } from '@/types/points'
import type { PointsSubject } from '@/utils/pointSeason'
import { levelProgress } from '@/utils/profile'

type PointsEarnedCardProps = {
	points: PointsAward
	// "Esta compra…" / "Esta donación…" in the season notice.
	subject: Exclude<PointsSubject, 'card'>
	className?: string
}

// Success screens (tickets, donations): the points the server gave for the
// action, counted up, with the progress to the next level and the season
// notice. No card at 0 points (never "+0"); the notice still explains a
// season that turned the action off.
export function PointsEarnedCard({
	points,
	subject,
	className = '',
}: PointsEarnedCardProps) {
	const s = useStrings()
	const { awarded, total, level, level_up } = points
	const season = points.season ?? null
	const levelName = level_up ? level?.name : undefined
	const { shown, counted, levelOpacity } = usePointsReveal(awarded, levelName)

	// The screen revalidates the profile after the action. Until it reports
	// this action's total, its progress is the old one: don't show it.
	const gamification = useProfile().data?.gamification
	const fresh = gamification?.points === total
	const { progress, topLevel, pointsToNextLevel, nextLevel } =
		levelProgress(gamification)

	if (awarded === 0 && !season) return null

	const formatPoints = (value: number) => formatNumber(s, value)

	const summary = [
		s.points.youEarned(formatPoints(awarded)),
		s.points.totalSentence(formatPoints(total)),
		levelName ? s.points.levelUpSentence(levelName) : null,
		fresh && nextLevel
			? s.points.toNextSentence(formatPoints(pointsToNextLevel), nextLevel)
			: null,
	]
		.filter(Boolean)
		.join(' ')

	return (
		<View className={`gap-3 ${className}`}>
			{awarded > 0 && (
				<View
					accessible
					accessibilityLabel={summary}
					className='rounded-2xl border-1.5 border-card-border bg-hoja p-4'
				>
					<View className='flex-row items-center gap-3'>
						<IconBox icon={Coins02Icon} tone='accent' />

						<View style={{ flex: 1, minWidth: 0 }}>
							<Text className='text-overline text-tinta-2'>
								{s.points.earned}
							</Text>
							<View className='flex-row items-baseline gap-1.5'>
								<Text className='font-display-x text-[34px] text-bosque'>
									+{formatPoints(shown)}
								</Text>
								<Text className='text-h3 text-bosque'>
									{s.points.pointsWord}
								</Text>
							</View>
						</View>
					</View>

					<Text className='text-meta mt-2 text-tinta-2'>
						{s.points.total(formatPoints(total))}
						{level ? s.points.levelSuffix(level.name) : ''}
					</Text>

					{fresh && (
						<>
							<ProgressBar
								progress={progress}
								accessibilityLabel={s.points.progressToNext}
								className='mt-3'
							/>
							{!topLevel && nextLevel && (
								<Text className='text-meta mt-2 text-tinta'>
									{s.points.toNext.before}
									<Text className='font-sans-bold'>
										{formatPoints(pointsToNextLevel)}
									</Text>
									{s.points.toNext.middle}
									<Text className='font-sans-bold'>{nextLevel}</Text>
									{s.points.toNext.after}
								</Text>
							)}
						</>
					)}

					{levelName && counted && (
						<Animated.View className='mt-3' style={{ opacity: levelOpacity }}>
							<Badge
								tone='success'
								icon={Crown02Icon}
								label={s.points.levelUp(levelName)}
							/>
						</Animated.View>
					)}
				</View>
			)}

			{season && (
				<SeasonPointsNotice
					season={season}
					awarded={awarded}
					subject={subject}
				/>
			)}
		</View>
	)
}
