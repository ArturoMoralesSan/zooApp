import { Calendar03Icon } from '@hugeicons/core-free-icons'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { IconBox } from '@/components/ui/IconBox'
import colors from '@/theme/colors'
import type { ExploreEvent } from '@/types/explore'
import { getEventImageUrl } from '@/utils/explore'

export const EVENT_HERO_HEIGHT = 400

type EventHeroProps = {
	event: ExploreEvent
}

// The event's photo behind the top bar, like the species detail (A-11).
export function EventHero({ event }: EventHeroProps) {
	const insets = useSafeAreaInsets()
	const imageUrl = getEventImageUrl(event.image)

	return (
		<View
			className='w-full overflow-hidden bg-niebla'
			style={{ height: EVENT_HERO_HEIGHT }}
		>
			{imageUrl ? (
				<Image
					source={{ uri: imageUrl }}
					contentFit='cover'
					accessibilityIgnoresInvertColors
					accessibilityLabel={event.name}
					style={{ width: '100%', height: '100%' }}
				/>
			) : (
				<View className='h-full w-full items-center justify-center bg-niebla'>
					<IconBox icon={Calendar03Icon} size='lg' />
				</View>
			)}

			<View
				className='absolute inset-0 bg-bosque/[0.08]'
				pointerEvents='none'
			/>

			{/* Soft scrim so the light status bar icons stay legible */}
			{imageUrl && (
				<LinearGradient
					pointerEvents='none'
					colors={[`${colors.tinta}66`, `${colors.tinta}00`]}
					style={{
						position: 'absolute',
						top: 0,
						left: 0,
						right: 0,
						height: insets.top + 72,
					}}
				/>
			)}
		</View>
	)
}
