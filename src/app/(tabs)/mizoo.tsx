import {
	Cards01Icon,
	QrCodeIcon,
	UserGroupIcon,
} from '@hugeicons/core-free-icons'
import { router } from 'expo-router'
import { useState } from 'react'
import { RefreshControl, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useStrings } from '@/hooks/useStrings'
import { CollectionProgressCard } from '@/components/mizoo/CollectionProgressCard'
import { EarnPointsCard } from '@/components/mizoo/EarnPointsCard'
import { LevelCard } from '@/components/mizoo/LevelCard'
import { SeeMoreTile } from '@/components/mizoo/SeeMoreTile'
import { SpeciesOfTheDayCard } from '@/components/mizoo/SpeciesOfTheDayCard'
import { SpeciesTile } from '@/components/mizoo/SpeciesTile'
import { SeasonBanner } from '@/components/points/SeasonBanner'
import { SeasonChip } from '@/components/points/SeasonChip'
import { QueryView } from '@/components/ui/QueryView'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { TabHeader } from '@/components/ui/TabHeader'
import { TextLink } from '@/components/ui/TextLink'
import { useAuth } from '@/contexts/AuthContext'
import { useCards } from '@/hooks/useCards'
import { usePointSeason } from '@/hooks/usePointSeason'
import { useProfile } from '@/hooks/useProfile'
import { useScrolled } from '@/hooks/useScrolled'
import { useSessionRedirect } from '@/hooks/useSessionRedirect'
import { useSpecies } from '@/hooks/useSpecies'
import colors from '@/theme/colors'
import { getTabBarExtraSpace } from '@/theme/layout'
import type { Species } from '@/types/species'
import { levelProgress } from '@/utils/profile'
import { speciesOfTheDay } from '@/utils/speciesOfTheDay'

// Species shown before the "Ver más" tile.
const CAROUSEL_LIMIT = 8

// Shares the carousel's query, so it has no loading state of its own.
function SpeciesOfTheDaySection({ species }: { species: Species[] }) {
	const s = useStrings()
	const pick = speciesOfTheDay(species)

	if (!pick) return null

	return (
		<View className='mt-6'>
			<SectionTitle title={s.mizoo.speciesOfTheDay} />

			<SpeciesOfTheDayCard
				species={pick}
				onPress={() => router.push(`/species/${pick.id}`)}
			/>
		</View>
	)
}

export default function MiZoo() {
	const s = useStrings()
	const { scrolled, onScroll } = useScrolled()
	const insets = useSafeAreaInsets()

	const { user, refreshUser } = useAuth()
	const profile = useProfile()
	const cards = useCards()
	const speciesQuery = useSpecies()
	const season = usePointSeason()

	const [refreshing, setRefreshing] = useState(false)

	useSessionRedirect()

	const handleRefresh = async () => {
		setRefreshing(true)

		try {
			await Promise.all([
				cards.refresh(),
				speciesQuery.refresh(),
				profile.refresh(),
				refreshUser(),
				season.refresh(),
			])
		} finally {
			setRefreshing(false)
		}
	}

	// Same derivation as the profile screen; the session user covers a
	// profile that hasn't loaded.
	const gamification = profile.data?.gamification
	const points = gamification?.points ?? user?.points ?? 0
	const level =
		gamification?.current_level?.name ||
		user?.level?.name ||
		s.common.defaultLevel
	const { progress, pointsToNextLevel, nextLevel } = levelProgress(gamification)

	return (
		<ScreenBackground>
			{/* ENCABEZADO FIJO */}
			<TabHeader scrolled={scrolled} title={s.explore.tabs.mizoo} />

			<ScrollView
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='flex-1'
				contentContainerClassName='px-5 pt-2'
				contentContainerStyle={{
					paddingBottom: 120 + getTabBarExtraSpace(insets.bottom),
				}}
				showsVerticalScrollIndicator={false}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={handleRefresh}
						tintColor={colors.esmeralda}
						colors={[colors.esmeralda]}
					/>
				}
			>
				{/* NIVEL Y PUNTOS */}
				<LevelCard
					level={level}
					points={points}
					progress={progress}
					pointsToNextLevel={pointsToNextLevel}
					nextLevel={nextLevel}
					footer={
						// Stays after the banner is closed, so the details are
						// always one tap away.
						season.data && (
							<SeasonChip
								title={season.data.title}
								icon={season.data.icon}
								color={season.data.color}
								onPress={() => router.push('/points/season')}
							/>
						)
					}
				/>

				<SeasonBanner className='mt-3' />

				{/* TU COLECCIÓN: ZooDeck progress, the way to earn points */}
				<View className='mt-6'>
					<SectionTitle
						title={s.mizoo.yourCollection}
						trailing={
							<TextLink
								label={s.mizoo.seeAll}
								onPress={() => router.push('/deck')}
							/>
						}
					/>

					<QueryView
						query={cards}
						loadingMessage={s.mizoo.loadingCollection}
						errorTitle={s.mizoo.collectionError}
						isEmpty={(list) => list.length === 0}
						empty={{
							icon: Cards01Icon,
							title: s.mizoo.noCardsTitle,
							message: s.mizoo.noCardsMessage,
							action: {
								title: s.duel.scanQr,
								icon: QrCodeIcon,
								onPress: () => router.push('/duel/scan'),
							},
						}}
					>
						{(list) => (
							<CollectionProgressCard
								owned={list.filter((card) => card.encountered).length}
								total={list.length}
								onCapture={() => router.push('/deck/map')}
								onOpenCollection={() => router.push('/deck')}
							/>
						)}
					</QueryView>
				</View>

				{/* ESPECIES: replaces A-06's card collection */}
				<View className='mt-6'>
					<SectionTitle
						title={s.mizoo.species}
						subtitle={
							speciesQuery.data
								? s.mizoo.speciesCount(speciesQuery.data.length)
								: undefined
						}
						trailing={
							<TextLink
								label={s.mizoo.seeAll}
								onPress={() => router.push('/species')}
							/>
						}
					/>

					<QueryView
						query={speciesQuery}
						loadingMessage={s.mizoo.loadingSpecies}
						loadingLayout='tiles'
						errorTitle={s.mizoo.speciesError}
						isEmpty={(species) => species.length === 0}
						empty={{
							icon: UserGroupIcon,
							title: s.mizoo.noSpeciesTitle,
							message: s.mizoo.noSpeciesMessage,
						}}
					>
						{(species) => (
							<>
								<ScrollView
									horizontal
									showsHorizontalScrollIndicator={false}
									nestedScrollEnabled
									className='-mx-5'
									contentContainerClassName='gap-3 px-5'
								>
									{species.slice(0, CAROUSEL_LIMIT).map((item) => (
										<SpeciesTile
											key={item.id}
											species={item}
											onPress={() => router.push(`/species/${item.id}`)}
										/>
									))}

									{species.length > CAROUSEL_LIMIT && (
										<SeeMoreTile
											remaining={species.length - CAROUSEL_LIMIT}
											onPress={() => router.push('/species')}
										/>
									)}
								</ScrollView>

								<SpeciesOfTheDaySection species={species} />
							</>
						)}
					</QueryView>
				</View>

				{/* CÓMO GANAR PUNTOS */}
				<View className='mt-6'>
					<SectionTitle title={s.mizoo.howToEarn} />

					<EarnPointsCard
						onOpenSeason={
							season.data ? () => router.push('/points/season') : undefined
						}
					/>
				</View>
			</ScrollView>
		</ScreenBackground>
	)
}
