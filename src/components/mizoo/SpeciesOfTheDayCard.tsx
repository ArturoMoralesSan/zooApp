import { UserGroupIcon } from '@hugeicons/core-free-icons'
import { Image } from 'expo-image'
import { Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { Card } from '@/components/ui/Card'
import { Icon } from '@/components/ui/Icon'
import colors from '@/theme/colors'
import type { Species } from '@/types/species'
import { focalPointPosition } from '@/utils/focalPosition'

type SpeciesOfTheDayCardProps = {
	species: Species
	onPress: () => void
}

// MiZoo's daily highlight: a wide photo over the name and the start of the
// description, opening the species detail.
export function SpeciesOfTheDayCard({
	species,
	onPress,
}: SpeciesOfTheDayCardProps) {
	const s = useStrings()
	return (
		<Card
			padding='none'
			onPress={onPress}
			accessibilityLabel={s.mizoo.speciesOfTheDayLabel(species.common_name)}
		>
			{species.image ? (
				<Image
					source={{ uri: species.image }}
					contentFit='cover'
					contentPosition={focalPointPosition(species.image_focal)}
					accessibilityIgnoresInvertColors
					style={{ width: '100%', height: 180 }}
				/>
			) : (
				<View className='h-[180px] w-full items-center justify-center bg-hoja'>
					<Icon icon={UserGroupIcon} size={32} color={colors.esmeralda} />
				</View>
			)}

			<View className='p-4'>
				<Text className='text-h3' numberOfLines={1}>
					{species.common_name}
				</Text>

				{species.scientific_name && (
					<Text className='text-meta italic' numberOfLines={1}>
						{species.scientific_name}
					</Text>
				)}

				{species.description && (
					<Text className='text-body mt-2 text-tinta-2' numberOfLines={3}>
						{species.description}
					</Text>
				)}
			</View>
		</Card>
	)
}
