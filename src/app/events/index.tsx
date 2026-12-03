import { Calendar03Icon, StarIcon } from '@hugeicons/core-free-icons'
import { router } from 'expo-router'
import { useMemo, useState } from 'react'
import { RefreshControl, ScrollView, Text, View } from 'react-native'

import { EventCard } from '@/components/explore/EventCard'
import { Chip } from '@/components/ui/Chip'
import { KeyboardScrollView } from '@/components/ui/KeyboardScrollView'
import { QueryView } from '@/components/ui/QueryView'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { SearchField } from '@/components/ui/SearchField'
import { ScreenHeader } from '@/components/ui/TabHeader'
import { TextLink } from '@/components/ui/TextLink'
import { TopBar } from '@/components/ui/TopBar'
import { useEvents } from '@/hooks/useEvents'
import { useScrolled } from '@/hooks/useScrolled'
import { useSessionRedirect } from '@/hooks/useSessionRedirect'
import { useStrings } from '@/hooks/useStrings'
import colors from '@/theme/colors'
import { useScrollBottomSpace } from '@/theme/layout'
import {
	type EventFilters,
	type EventWhen,
	eventTypes,
	filterEvents,
	hasEventFilters,
	NO_EVENT_FILTERS,
} from '@/utils/events'

const WHEN_OPTIONS: EventWhen[] = ['all', 'today', 'week', 'month']

// Every upcoming event, stacked with the same card as Explorar's carousel,
// filtered on the device: the list is small and already complete.
export default function EventsScreen() {
	const s = useStrings()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const eventsQuery = useEvents()
	const bottomSpace = useScrollBottomSpace(32)

	const [filters, setFilters] = useState<EventFilters>(NO_EVENT_FILTERS)
	const [refreshing, setRefreshing] = useState(false)

	useSessionRedirect()

	const events = useMemo(() => eventsQuery.data ?? [], [eventsQuery.data])
	const types = useMemo(() => eventTypes(s, events), [s, events])
	const filtered = useMemo(
		() => filterEvents(s, events, filters),
		[s, events, filters],
	)
	const filtering = hasEventFilters(filters)

	const setFilter = <K extends keyof EventFilters>(
		key: K,
		value: EventFilters[K],
	) => setFilters((current) => ({ ...current, [key]: value }))

	const handleRefresh = async () => {
		setRefreshing(true)

		try {
			await eventsQuery.refresh()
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

			<KeyboardScrollView
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='flex-1'
				contentContainerClassName='grow px-5 pt-2'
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
					onLayout={onTitleLayout}
				/>

				{/* BUSCADOR */}
				<SearchField
					label={s.events.search}
					className='mb-1'
					value={filters.search}
					onChangeText={(search) => setFilter('search', search)}
					placeholder={s.events.searchPlaceholder}
				/>

				{/* TIPO: only when there is more than one to choose from */}
				{types.length > 1 && (
					<ScrollView
						horizontal
						showsHorizontalScrollIndicator={false}
						accessibilityLabel={s.events.typeFilters}
						className='-mx-0.5 mt-4 grow-0'
						contentContainerClassName='items-center pl-0.5 pr-5'
					>
						<Chip
							label={s.events.allTypes}
							selected={filters.type === null}
							onPress={() => setFilter('type', null)}
							className='mr-2'
						/>

						{types.map((type) => (
							<Chip
								key={type}
								label={type}
								selected={filters.type === type}
								onPress={() => setFilter('type', type)}
								className='mr-2'
							/>
						))}
					</ScrollView>
				)}

				{/* FECHA Y DESTACADOS */}
				<ScrollView
					horizontal
					showsHorizontalScrollIndicator={false}
					accessibilityLabel={s.events.whenFilters}
					className='-mx-0.5 mt-2 grow-0'
					contentContainerClassName='items-center pl-0.5 pr-5'
				>
					<Chip
						label={s.events.featuredOnly}
						icon={StarIcon}
						look='soft'
						selected={filters.featuredOnly}
						onPress={() => setFilter('featuredOnly', !filters.featuredOnly)}
						className='mr-2'
					/>

					{WHEN_OPTIONS.map((when) => (
						<Chip
							key={when}
							label={s.events.when[when]}
							look='soft'
							selected={filters.when === when}
							onPress={() => setFilter('when', when)}
							className='mr-2'
						/>
					))}
				</ScrollView>

				{/* RESULTADOS */}
				{eventsQuery.data && (
					<View className='mt-4 h-10 flex-row items-center justify-between'>
						<Text className='text-meta text-tinta'>
							{s.events.count(filtered.length)}
						</Text>

						{filtering && (
							<TextLink
								label={s.events.clearFilters}
								onPress={() => setFilters(NO_EVENT_FILTERS)}
							/>
						)}
					</View>
				)}

				<QueryView
					query={eventsQuery}
					loadingMessage={s.explore.loadingEvents}
					loadingLayout='tiles'
					errorTitle={s.explore.eventsError}
					isEmpty={() => filtered.length === 0}
					empty={
						events.length === 0
							? {
									icon: Calendar03Icon,
									title: s.explore.noUpcomingEventsTitle,
									message: s.explore.noEventsMessage,
								}
							: {
									icon: Calendar03Icon,
									title: s.events.noResultsTitle,
									message: s.events.noResultsMessage,
								}
					}
					className='mt-2'
				>
					{() => (
						<View className='mt-2'>
							{filtered.map((event, index) => (
								<EventCard
									key={event.id}
									event={event}
									isLast={index === filtered.length - 1}
									fullWidth
									onPress={() => router.push(`/events/${event.id}`)}
								/>
							))}
						</View>
					)}
				</QueryView>

				<View style={{ height: bottomSpace }} />
			</KeyboardScrollView>
		</ScreenBackground>
	)
}
