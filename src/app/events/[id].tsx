import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { Animated, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { EVENT_HERO_HEIGHT, EventHero } from '@/components/events/EventHero'
import { EventInfoGrid } from '@/components/events/EventInfoGrid'
import { SpeciesStateFrame } from '@/components/species/SpeciesStateFrame'
import { Badge } from '@/components/ui/Badge'
import { QueryView } from '@/components/ui/QueryView'
import { ScreenStatusBar } from '@/components/ui/ScreenStatusBar'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { TopBar } from '@/components/ui/TopBar'
import { useEventDetail } from '@/hooks/useEvents'
import { useScrolled } from '@/hooks/useScrolled'
import { useSessionRedirect } from '@/hooks/useSessionRedirect'
import { useStrings } from '@/hooks/useStrings'
import { useScrollBottomSpace } from '@/theme/layout'
import { eventTypeLabel } from '@/utils/events'
import { getEventImageUrl } from '@/utils/explore'

// Photo on top and a white sheet that rises over it, like the species detail.
export default function EventDetailScreen() {
	const s = useStrings()
	const router = useRouter()
	const bottomSpace = useScrollBottomSpace(32)
	const params = useLocalSearchParams<{ id: string }>()
	const detail = useEventDetail(params.id)

	const [scrollY] = useState(() => new Animated.Value(0))

	useSessionRedirect()

	const sheetMarginTop = scrollY.interpolate({
		inputRange: [0, 180],
		outputRange: [-40, -220],
		extrapolate: 'clamp',
	})

	// The sheet (hero, -40 overlap, rising 2px per scrolled px) meets the
	// bar's bottom edge here.
	const insets = useSafeAreaInsets()
	const { pastTitle: pastHero, onScroll } = useScrolled(
		(EVENT_HERO_HEIGHT - 40 - (insets.top + 56)) / 2,
	)

	return (
		<QueryView
			query={detail}
			loadingMessage={s.events.loadingOne}
			errorTitle={s.events.oneError}
			wrapper={(state) => (
				<SpeciesStateFrame onBack={() => router.back()}>
					{state}
				</SpeciesStateFrame>
			)}
		>
			{(event) => (
				<View className='relative flex-1'>
					<Animated.ScrollView
						className='flex-1 bg-blanco'
						contentContainerStyle={{ paddingBottom: bottomSpace }}
						showsVerticalScrollIndicator={false}
						scrollEventThrottle={16}
						onScroll={Animated.event(
							[{ nativeEvent: { contentOffset: { y: scrollY } } }],
							{ useNativeDriver: false, listener: onScroll },
						)}
					>
						<EventHero event={event} />

						<Animated.View
							className='relative z-10 w-full overflow-hidden rounded-t-3xl border-t-1.5 border-t-card-border bg-blanco'
							style={{ marginTop: sheetMarginTop }}
						>
							<View className='px-5 pb-7 pt-6'>
								{/* TIPO Y DESTACADO */}
								<View className='flex-row flex-wrap items-center gap-2'>
									<Badge
										label={eventTypeLabel(s, event).toUpperCase()}
										tone='success'
									/>

									{event.is_featured && (
										<Badge label={s.events.featured} tone='pending' />
									)}
								</View>

								{/* NOMBRE */}
								<Text className='text-h1 mt-3'>{event.name}</Text>

								{/* FECHA, HORARIO, ZONA Y CUPO */}
								<EventInfoGrid event={event} />

								{/* DESCRIPCIÓN */}
								{event.description && (
									<View className='mt-3'>
										<SectionTitle title={s.events.about} className='mb-2' />

										<Text className='text-body text-tinta-2'>
											{event.description}
										</Text>
									</View>
								)}
							</View>
						</Animated.View>
					</Animated.ScrollView>

					<ScreenStatusBar
						style={
							getEventImageUrl(event.image) && !pastHero ? 'light' : 'dark'
						}
					/>

					<TopBar
						overlay
						onBack={() => router.back()}
						title={event.name}
						showTitle={pastHero}
						scrolled={pastHero}
					/>
				</View>
			)}
		</QueryView>
	)
}
