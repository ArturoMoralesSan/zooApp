import { Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useStrings } from '@/hooks/useStrings'

type LocationBadgeProps = {
	locationAccuracy: number | null
}

// Sits 12px under MapHeaderCard.
export function LocationBadge({ locationAccuracy }: LocationBadgeProps) {
	const s = useStrings()
	const insets = useSafeAreaInsets()

	return (
		<View
			style={{ top: insets.top + 110 }}
			className='absolute right-5 flex-row items-center rounded-2xl border-1.5 border-card-border bg-niebla px-[11px] py-2'
		>
			{/* eslint-disable-next-line no-restricted-syntax -- user-location blue, standard map convention */}
			<View className='mr-[7px] h-[9px] w-[9px] rounded-[5px] bg-[#0977B8]' />

			<View>
				<Text className='font-sans-bold text-[12px] text-tinta'>
					{s.map.yourLocation}
				</Text>

				{locationAccuracy !== null && (
					<Text className='text-meta mt-px'>
						{s.map.accuracy(Math.round(locationAccuracy))}
					</Text>
				)}
			</View>
		</View>
	)
}
