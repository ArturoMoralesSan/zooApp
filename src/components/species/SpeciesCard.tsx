import { ArrowRight01Icon, UserGroupIcon } from '@hugeicons/core-free-icons'
import { Image } from 'expo-image'
import { Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { Icon } from '@/components/ui/Icon'
import colors from '@/theme/colors'
import type { Species } from '@/types/species'
import { focalPointPosition } from '@/utils/focalPosition'

type SpeciesCardProps = {
	species: Species
	onPress: () => void
	className?: string
}

// A-10 catalog card: photo (or a Hoja placeholder), name with the
// scientific name, category chip, description and "Ver información".
export function SpeciesCard({ species, onPress, className }: SpeciesCardProps) {
	const s = useStrings()
	return (
		<Card
			padding='none'
			onPress={onPress}
			accessibilityLabel={s.species.seeInfoLabel(species.common_name)}
			className={className}
		>
			{species.image ? (
				<Image
					source={{ uri: species.image }}
					contentFit='cover'
					contentPosition={focalPointPosition(species.image_focal)}
					accessibilityIgnoresInvertColors
					style={{ width: '100%', height: 232 }}
				/>
			) : (
				<View className='h-[232px] w-full items-center justify-center bg-hoja'>
					<Icon icon={UserGroupIcon} size={40} color={colors.esmeralda} />
				</View>
			)}

			<View className='p-4'>
				<View className='flex-row items-center gap-3'>
					<View className='min-w-0 flex-1'>
						<Text className='text-h3 text-tinta' numberOfLines={1}>
							{species.common_name}
						</Text>

						{species.scientific_name && (
							<Text className='text-meta mt-1 italic' numberOfLines={1}>
								{species.scientific_name}
							</Text>
						)}
					</View>

					<View className='h-8 w-8 shrink-0 items-center justify-center rounded-full bg-esmeralda'>
						<Icon
							icon={ArrowRight01Icon}
							size={20}
							color={colors.blanco}
							strong
						/>
					</View>
				</View>

				{species.category?.name && (
					<Chip look='hoja' label={species.category.name} className='mt-3' />
				)}

				{species.description && (
					<Text className='text-body mt-3 text-tinta' numberOfLines={2}>
						{species.description}
					</Text>
				)}

				<Text className='mt-3 font-sans-bold text-[14px] text-esmeralda underline'>
					{s.species.seeInfo}
				</Text>
			</View>
		</Card>
	)
}
