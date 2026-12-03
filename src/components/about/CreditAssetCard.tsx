import {
	CubeIcon,
	Image01Icon,
	ImageCropIcon,
} from '@hugeicons/core-free-icons'
import type { IconSvgElement } from '@hugeicons/react-native'
import { Image } from 'expo-image'
import { Fragment } from 'react'
import { Text, View } from 'react-native'

import { CreditLine } from '@/components/about/CreditLine'
import { Card } from '@/components/ui/Card'
import { Icon } from '@/components/ui/Icon'
import colors from '@/theme/colors'
import type { CreditAsset } from '@/types/credits'
import type { CreditGroup } from '@/utils/credits'

const ICONS: Record<CreditAsset, IconSvgElement> = {
	artwork: Image01Icon,
	thumbnail: ImageCropIcon,
	model: CubeIcon,
	image: Image01Icon,
}

const PHOTO_SIZE = 48

type CreditAssetCardProps = {
	group: CreditGroup
	className?: string
}

// One asset of a card (illustration, thumbnail or 3D model), or one species
// photo shown beside its label, and its credits.
export function CreditAssetCard({
	group,
	className = '',
}: CreditAssetCardProps) {
	const { image } = group

	return (
		<Card className={className}>
			{image ? (
				<View className='mb-3 flex-row items-center gap-3'>
					<View className='overflow-hidden rounded-xl bg-hoja'>
						<Image
							source={{ uri: image.url }}
							style={{ width: PHOTO_SIZE, height: PHOTO_SIZE }}
							contentFit='cover'
							cachePolicy='memory-disk'
							accessibilityLabel={image.alt_text ?? undefined}
						/>
					</View>
					<Text className='text-overline'>{group.label}</Text>
				</View>
			) : (
				<View className='mb-2 flex-row items-center gap-1.5'>
					<Icon icon={ICONS[group.asset]} size={16} color={colors.tinta2} />
					<Text className='text-overline'>{group.label}</Text>
				</View>
			)}

			{group.credits.map((credit, index) => (
				<Fragment key={credit.id}>
					{index > 0 && <View className='h-3' />}
					<CreditLine credit={credit} />
				</Fragment>
			))}
		</Card>
	)
}
