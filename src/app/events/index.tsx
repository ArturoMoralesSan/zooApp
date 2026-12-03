import { Calendar03Icon } from '@hugeicons/core-free-icons'
import { router } from 'expo-router'
import { useCallback, useState } from 'react'
import { RefreshControl, ScrollView } from 'react-native'

import { EventCard } from '@/components/explore/EventCard'
import { QueryView } from '@/components/ui/QueryView'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { ScreenHeader } from '@/components/ui/TabHeader'
import Toast from '@/components/ui/Toast'
import { TopBar } from '@/components/ui/TopBar'
import { useEvents } from '@/hooks/useEvents'
import { useScrolled } from '@/hooks/useScrolled'
import { useSessionRedirect } from '@/hooks/useSessionRedirect'
import { useStrings } from '@/hooks/useStrings'
import colors from '@/theme/colors'
import { useScrollBottomSpace } from '@/theme/layout'

// Every upcoming event, stacked with the same card as Explorar's carousel.
export default function EventsScreen() {
	const s = useStrings()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const events = useEvents()
	const bottomSpace = useScrollBottomSpace(32)

	const [refreshing, setRefreshing] = useState(false)
	const [comingSoon, setComingSoon] = useState(false)
	const hideComingSoon = useCallback(() => setComingSoon(false), [])

	useSessionRedirect()

	const handleRefresh = async () => {
		setRefreshing(true)

		try {
			await events.refresh()
		} finally {
			setRefreshing(false)
		}
	}

	return (
		<ScreenBackground>
			<TopBar
				onBack={() => router.back()}
				title={s.explore.allEventsTitle}
				showTitle={pastTitle}
				scrolled={scrolled}
			/>

			<ScrollView
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='flex-1'
				contentContainerClassName='grow px-5 pt-2'
				contentContainerStyle={{ paddingBottom: bottomSpace }}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={handleRefresh}
						tintColor={colors.esmeralda}
						colors={[colors.esmeralda]}
					/>
				}
			>
				<ScreenHeader
					title={s.explore.allEventsTitle}
					subtitle={s.explore.allEventsSubtitle}
					className='mb-6'
					onLayout={onTitleLayout}
				/>

				<QueryView
					query={events}
					loadingMessage={s.explore.loadingEvents}
					loadingLayout='tiles'
					errorTitle={s.explore.eventsError}
					isEmpty={(list) => list.length === 0}
					empty={{
						icon: Calendar03Icon,
						title: s.explore.noUpcomingEventsTitle,
						message: s.explore.noEventsMessage,
					}}
				>
					{(list) =>
						list.map((event, index) => (
							<EventCard
								key={event.id}
								event={event}
								isLast={index === list.length - 1}
								fullWidth
								onPress={() => setComingSoon(true)}
							/>
						))
					}
				</QueryView>
			</ScrollView>

			<Toast
				visible={comingSoon}
				type='warning'
				title={s.common.comingSoon}
				message={s.explore.eventDetailSoon}
				onHide={hideComingSoon}
			/>
		</ScreenBackground>
	)
}
