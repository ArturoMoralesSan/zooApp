import {
	Calendar03Icon,
	Clock01Icon,
	Location01Icon,
	UserGroupIcon,
} from '@hugeicons/core-free-icons'
import type { IconSvgElement } from '@hugeicons/react-native'
import { Text, View } from 'react-native'

import { Card } from '@/components/ui/Card'
import { IconBox } from '@/components/ui/IconBox'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { useStrings } from '@/hooks/useStrings'
import type { ExploreEvent } from '@/types/explore'
import { eventDateText, eventTimeText } from '@/utils/events'

type InfoTileProps = {
	icon: IconSvgElement
	label: string
	value: string
}

// Same tile as the species data: icon, overline label and the value.
function InfoTile({ icon, label, value }: InfoTileProps) {
	return (
		<View className='mb-3 w-[48.5%]'>
			<Card padding='none' className='grow p-3'>
				<IconBox icon={icon} size='sm' />

				<Text className='text-overline mt-3 text-tinta-2'>{label}</Text>

				<Text className='mt-1 font-sans-bold text-[14px] text-tinta'>
					{value}
				</Text>
			</Card>
		</View>
	)
}

type EventInfoGridProps = {
	event: ExploreEvent
}

export function EventInfoGrid({ event }: EventInfoGridProps) {
	const s = useStrings()

	return (
		<View className='mt-6'>
			<SectionTitle title={s.events.details} />

			<View className='flex-row flex-wrap justify-between'>
				<InfoTile
					icon={Calendar03Icon}
					label={s.events.date}
					value={eventDateText(s, event)}
				/>

				<InfoTile
					icon={Clock01Icon}
					label={s.events.time}
					value={eventTimeText(s, event)}
				/>

				{event.zone && (
					<InfoTile
						icon={Location01Icon}
						label={s.events.zone}
						value={event.zone.name}
					/>
				)}

				{event.capacity !== null && (
					<InfoTile
						icon={UserGroupIcon}
						label={s.events.capacity}
						value={s.events.capacityValue(event.capacity)}
					/>
				)}
			</View>
		</View>
	)
}
