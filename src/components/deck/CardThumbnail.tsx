import { Image } from 'expo-image'
import { View } from 'react-native'

import { useCardAsset } from '@/hooks/useCardAsset'
import type { OwnedCard } from '@/types/cards'
import { focalPointPosition } from '@/utils/focalPosition'

type CardThumbnailProps = {
	card: OwnedCard
	className?: string
	// Fills a column whose height depends on its content (see ListCard).
	fill?: boolean
}

// An owned card's thumbnail from the offline pack when it's on the phone,
// its URL otherwise; a Hoja block when there's none.
export function CardThumbnail({
	card,
	className = '',
	fill = false,
}: CardThumbnailProps) {
	const { uri } = useCardAsset(
		card.id,
		'thumbnail',
		card.pack?.thumbnail,
		card.thumbnail_image,
	)

	const style = fill ? { flex: 1 } : undefined

	if (!uri) return <View className={`bg-hoja ${className}`} style={style} />

	// expo-image takes no className: the wrapper sizes and rounds it.
	return (
		<View className={`overflow-hidden bg-hoja ${className}`} style={style}>
			<Image
				source={{ uri }}
				contentFit='cover'
				contentPosition={focalPointPosition(card.thumbnail_focal)}
				accessibilityIgnoresInvertColors
				style={{ width: '100%', height: '100%' }}
			/>
		</View>
	)
}
