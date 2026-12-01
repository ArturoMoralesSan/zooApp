import { Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { Icon } from '@/components/ui/Icon'
import type { PointsAwardSeason } from '@/types/points'
import {
	asSentence,
	type PointsSubject,
	seasonPointsText,
	seasonIcon,
	seasonTones,
	withAlpha,
} from '@/utils/pointSeason'

type SeasonPointsNoticeProps = {
	season: PointsAwardSeason
	awarded: number
	// What earned the points: "Esta carta…", "Esta compra…".
	subject: PointsSubject
	className?: string
}

// Why an action (a won card, a ticket order, a donation) gave more, fewer or
// no points. Compact Notice layout, in the season's tones.
export function SeasonPointsNotice({
	season,
	awarded,
	subject,
	className = '',
}: SeasonPointsNoticeProps) {
	const s = useStrings()
	const tones = seasonTones(season.color)
	const change = seasonPointsText(s, subject, awarded, season.base_points)

	return (
		<View
			accessible
			accessibilityLabel={[
				s.points.seasonLabel(asSentence(season.title)),
				change,
				season.message && asSentence(season.message),
			]
				.filter(Boolean)
				.join(' ')}
			className={`w-full flex-row items-start gap-3 rounded-xl border-1.5 px-4 py-3 ${className}`}
			style={{
				backgroundColor: tones.soft,
				borderColor: withAlpha(tones.accent, 0.35),
			}}
		>
			<View
				className='h-8 w-8 items-center justify-center rounded-lg'
				style={{ backgroundColor: tones.accent }}
			>
				<Icon
					icon={seasonIcon(season.icon)}
					size={20}
					color={tones.onAccent}
					strong
				/>
			</View>

			<View style={{ flex: 1, minWidth: 0 }}>
				{/* Overline + title, as in the banner: the zoo's title may
				    already start with "Temporada". */}
				<Text className='text-overline' style={{ color: tones.text }}>
					{s.points.season}
				</Text>
				<Text
					className='font-sans-bold text-[14px]'
					style={{ color: tones.text }}
				>
					{season.title}
				</Text>
				{change && (
					<Text className='text-meta mt-0.5' style={{ color: tones.text }}>
						{change}
					</Text>
				)}
				{season.message && (
					<Text className='text-meta mt-0.5' style={{ color: tones.text }}>
						{season.message}
					</Text>
				)}
			</View>
		</View>
	)
}
