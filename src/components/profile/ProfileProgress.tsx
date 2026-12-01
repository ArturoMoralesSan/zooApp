import { useStrings } from '@/hooks/useStrings'
import { type User } from '@/services/auth'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { StatCard } from '@/components/ui/StatCard'
import { Animated, Text, View } from 'react-native'

type ProfileProgressProps = {
	progressMarginTop: Animated.AnimatedInterpolation<number>
	user: User | null
	points: number
	currentLevel: string
	progress: number
	pointsToNextLevel: number
	nextLevel: string
}

export function ProfileProgress({
	progressMarginTop,
	user,
	points,
	currentLevel,
	progress,
	pointsToNextLevel,
	nextLevel,
}: ProfileProgressProps) {
	const s = useStrings()
	return (
		<Animated.View
			className='relative z-10 overflow-hidden rounded-t-3xl bg-blanco'
			style={{ marginTop: progressMarginTop }}
		>
			<View className='bg-blanco'>
				<View className='px-5 pb-7 pt-6'>
					<SectionTitle
						title={s.profile.progress}
						subtitle={s.profile.progressSubtitle}
						className=''
					/>

					<View className='mt-5 flex-row gap-3'>
						<StatCard
							layout='overline'
							tone='brand'
							value={points}
							label={s.profile.points}
						/>

						<StatCard
							layout='overline'
							value={currentLevel}
							label={s.profile.level}
						/>
					</View>

					{user?.gamification?.next_level && (
						<Card className='mt-3'>
							<View className='flex-row items-center justify-between'>
								<Text className='flex-1 font-sans-semibold text-[14px] text-tinta'>
									{s.points.progressToNext}
								</Text>

								<Badge label={`${progress}%`} tone='success' />
							</View>

							<ProgressBar
								progress={progress / 100}
								accessibilityLabel={s.points.progressToNext}
								className='mt-3'
							/>

							<Text className='text-body mt-3 text-tinta'>
								{s.points.toNext.before}
								<Text className='font-sans-bold text-tinta'>
									{pointsToNextLevel}
								</Text>
								{s.points.toNext.middle}
								<Text className='font-sans-semibold text-tinta'>
									{nextLevel}
								</Text>
								{s.points.toNext.after}.
							</Text>
						</Card>
					)}
				</View>
			</View>
		</Animated.View>
	)
}
