import {
	Calendar03Icon,
	HeartIcon,
	Location01Icon,
	Ticket01Icon,
	UserGroupIcon,
} from '@hugeicons/core-free-icons'
import { router } from 'expo-router'
import { useCallback, useState } from 'react'

import {
	NativeScrollEvent,
	NativeSyntheticEvent,
	RefreshControl,
	ScrollView,
	View,
} from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'

import { useStrings } from '@/hooks/useStrings'
import { ListCard } from '@/components/ui/ListCard'
import { QueryView } from '@/components/ui/QueryView'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { EventCard } from '@/components/explore/EventCard'
import { SeasonBanner } from '@/components/points/SeasonBanner'
import { SeasonDismissedToast } from '@/components/points/SeasonDismissedToast'
import { EventCarouselDots } from '@/components/explore/EventCarouselDots'
import { TabHeader } from '@/components/ui/TabHeader'
import { TextLink } from '@/components/ui/TextLink'
import Toast from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'
import { useExplore } from '@/hooks/useExplore'
import { usePaymentStatus } from '@/hooks/usePaymentStatus'
import { usePointSeason } from '@/hooks/usePointSeason'
import { useSessionRedirect } from '@/hooks/useSessionRedirect'

import colors from '@/theme/colors'
import { getTabBarExtraSpace } from '@/theme/layout'
import { useScrolled } from '@/hooks/useScrolled'

const PRIMARY = colors.esmeralda
const EVENT_CARD_WIDTH = 312
const CAROUSEL_GAP = 12

export default function Explorar() {
	const s = useStrings()
	const { scrolled, onScroll } = useScrolled()
	const insets = useSafeAreaInsets()

	const { refreshUser } = useAuth()

	const explore = useExplore()
	const season = usePointSeason()
	const { ticketsEnabled, donationsEnabled } = usePaymentStatus()
	const { refresh } = explore
	const events = explore.data?.featured_events ?? []
	const firstLoad = explore.isLoading && !explore.data

	const [refreshing, setRefreshing] = useState(false)
	const [activeEventIndex, setActiveEventIndex] = useState(0)
	const [comingSoon, setComingSoon] = useState<string | null>(null)
	const hideComingSoon = useCallback(() => setComingSoon(null), [])
	const [donationsToast, setDonationsToast] = useState(false)
	const hideDonationsToast = useCallback(() => setDonationsToast(false), [])
	const [seasonToast, setSeasonToast] = useState(false)
	const hideSeasonToast = useCallback(() => setSeasonToast(false), [])

	useSessionRedirect()

	const handleRefresh = async () => {
		setRefreshing(true)

		try {
			await Promise.all([refresh(), refreshUser(), season.refresh()])
		} finally {
			setRefreshing(false)
		}
	}

	const handleCarouselScroll = (
		event: NativeSyntheticEvent<NativeScrollEvent>,
	) => {
		const offsetX = event.nativeEvent.contentOffset.x
		const index = Math.round(offsetX / (EVENT_CARD_WIDTH + CAROUSEL_GAP))

		if (index >= 0 && index < events.length) {
			setActiveEventIndex(index)
		}
	}

	return (
		<SafeAreaView className='flex-1 bg-blanco' edges={['top']}>
			{/* ENCABEZADO FIJO */}
			<TabHeader scrolled={scrolled} title={s.explore.tabs.index} />

			<ScrollView
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='flex-1'
				contentContainerClassName='grow px-5 pt-2'
				contentContainerStyle={{
					paddingBottom: 140 + getTabBarExtraSpace(insets.bottom),
				}}
				showsVerticalScrollIndicator
				nestedScrollEnabled
				bounces
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={handleRefresh}
						tintColor={PRIMARY}
						colors={[PRIMARY]}
					/>
				}
			>
				{/* TEMPORADA DE PUNTOS: only while the zoo shows one */}
				<SeasonBanner className='mb-6' onDismiss={() => setSeasonToast(true)} />

				{/* EVENTOS DESTACADOS */}
				<View>
					<SectionTitle
						title={s.explore.featuredEvents}
						trailing={
							<TextLink
								label={s.explore.seeAllEvents}
								onPress={() => router.push('/events')}
							/>
						}
					/>

					<QueryView
						query={explore}
						loadingMessage={s.explore.loadingEvents}
						loadingLayout='tiles'
						errorTitle={s.explore.eventsError}
						isEmpty={(explore) => explore.featured_events.length === 0}
						empty={{
							icon: Calendar03Icon,
							title: s.explore.noEventsTitle,
							message: s.explore.noEventsMessage,
						}}
					>
						{() => (
							<>
								<ScrollView
									horizontal
									showsHorizontalScrollIndicator={false}
									nestedScrollEnabled
									decelerationRate='fast'
									snapToInterval={EVENT_CARD_WIDTH + CAROUSEL_GAP}
									snapToAlignment='start'
									disableIntervalMomentum
									onMomentumScrollEnd={handleCarouselScroll}
									className='-mx-5'
									contentContainerClassName='px-5'
								>
									{events.map((event, index) => (
										<EventCard
											key={event.id}
											event={event}
											isLast={index === events.length - 1}
											onPress={() => setComingSoon(s.explore.eventDetailSoon)}
										/>
									))}
								</ScrollView>

								{events.length > 1 && (
									<EventCarouselDots
										events={events}
										activeEventIndex={activeEventIndex}
									/>
								)}
							</>
						)}
					</QueryView>
				</View>

				{/* ACCIONES: the first load shows skeletons in their place (A-43) */}
				{!firstLoad && (
					<View className='mt-6'>
						<SectionTitle title={s.explore.whatToDo} />

						{/* A-05: tall Entradas tile at the left, Mapa and Especies stacked
						    at the right */}
						<View className='mb-3 flex-row items-stretch gap-3'>
							<View className='min-w-0 flex-1'>
								<ListCard
									className='grow'
									icon={Ticket01Icon}
									title={
										ticketsEnabled ? s.tickets.buyTitle : s.tickets.pricesTitle
									}
									layout='tile'
									watermark={Ticket01Icon}
									description={
										ticketsEnabled
											? s.explore.buyTicketsDescription
											: s.explore.ticketPricesDescription
									}
									onPress={() => router.push('/tickets')}
									showChevron={false}
								/>
							</View>

							<View className='min-w-0 flex-1 gap-3'>
								<ListCard
									icon={Location01Icon}
									layout='tile'
									title={s.explore.map}
									description={s.explore.mapDescription}
									onPress={() => router.push('/map')}
									showChevron={false}
								/>

								<ListCard
									icon={UserGroupIcon}
									layout='tile'
									title={s.explore.species}
									description={s.explore.speciesDescription}
									onPress={() => router.push('/species')}
									showChevron={false}
								/>
							</View>
						</View>

						{/* DONACIÓN: without donations in the app it only says so */}
						<ListCard
							className='mb-3'
							tone='dark'
							title={s.explore.donate}
							description={s.explore.donateDescription}
							icon={HeartIcon}
							onPress={() =>
								donationsEnabled
									? router.push('/donations')
									: setDonationsToast(true)
							}
							showChevron={donationsEnabled}
						/>
					</View>
				)}
			</ScrollView>

			<Toast
				visible={comingSoon !== null}
				type='warning'
				title={s.common.comingSoon}
				message={comingSoon ?? ''}
				onHide={hideComingSoon}
			/>

			<Toast
				visible={donationsToast}
				type='info'
				title={s.donations.unavailableTitle}
				message={s.donations.unavailableMessage}
				onHide={hideDonationsToast}
			/>

			<SeasonDismissedToast visible={seasonToast} onHide={hideSeasonToast} />
		</SafeAreaView>
	)
}
