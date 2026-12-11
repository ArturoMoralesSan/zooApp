import {
	Bug01Icon,
	Cards01Icon,
	QrCodeScanIcon,
	SwordsIcon,
} from '@hugeicons/core-free-icons'
import { router } from 'expo-router'
import { useCallback, useState } from 'react'
import { RefreshControl, ScrollView, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'

import { useStrings } from '@/hooks/useStrings'
import { CardGrid } from '@/components/deck/CardGrid'
import { CollectionTile } from '@/components/deck/CollectionTile'
import { MapPreviewCard } from '@/components/deck/MapPreviewCard'
import { OfflinePackCard } from '@/components/deck/OfflinePackCard'
import { OfflinePackIntroModal } from '@/components/deck/OfflinePackIntroModal'
import { SeasonBanner } from '@/components/points/SeasonBanner'
import { SeasonDismissedToast } from '@/components/points/SeasonDismissedToast'
import { ListCard } from '@/components/ui/ListCard'
import { Notice } from '@/components/ui/Notice'
import { QueryView } from '@/components/ui/QueryView'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { TabHeader } from '@/components/ui/TabHeader'
import { TextLink } from '@/components/ui/TextLink'
import { useAuth } from '@/contexts/AuthContext'
import { useCards } from '@/hooks/useCards'
import { useOfflinePackPrompts } from '@/hooks/useOfflinePackPrompts'
import { usePackValue } from '@/hooks/usePackStatus'
import { usePointSeason } from '@/hooks/usePointSeason'
import { useScrolled } from '@/hooks/useScrolled'
import { useSessionRedirect } from '@/hooks/useSessionRedirect'
import { useZooDeckMap } from '@/hooks/useZooDeckMap'
import { syncPack } from '@/services/packSync'
import colors from '@/theme/colors'
import { getTabBarExtraSpace } from '@/theme/layout'
import { formatBytes } from '@/utils/format'
import { ownedFirst } from '@/utils/cards'
import { ZOODECK_QUIZ_DEBUG } from '@/utils/zoodeckDebug'

const PRIMARY = colors.esmeralda
const COLLECTION_PREVIEW = 6

export default function ZooDeck() {
	const s = useStrings()
	const { scrolled, onScroll } = useScrolled()
	const insets = useSafeAreaInsets()
	const { refreshUser } = useAuth()

	const cards = useCards()
	const packBytes = usePackValue((status) => status.totalBytes)
	const season = usePointSeason()
	// No location here: the preview only frames the zones and animals, and
	// the tab shouldn't ask for it. Same key as the duels map before its fix.
	const zoodeckMap = useZooDeckMap(null)
	const prompts = useOfflinePackPrompts()
	const [refreshing, setRefreshing] = useState(false)
	const [seasonToast, setSeasonToast] = useState(false)
	const hideSeasonToast = useCallback(() => setSeasonToast(false), [])

	useSessionRedirect()

	const handleRefresh = async () => {
		setRefreshing(true)

		try {
			await Promise.all([
				cards.refresh(),
				refreshUser(),
				syncPack(),
				zoodeckMap.refresh(),
				season.refresh(),
			])
		} finally {
			setRefreshing(false)
		}
	}

	const owned = cards.data?.filter((card) => card.encountered).length ?? 0
	const total = cards.data?.length ?? 0

	return (
		<SafeAreaView className='flex-1 bg-blanco' edges={['top']}>
			<TabHeader scrolled={scrolled} title='ZooDeck' />

			<ScrollView
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='flex-1'
				contentContainerClassName='grow px-5 pt-2'
				contentContainerStyle={{
					paddingBottom: 140 + getTabBarExtraSpace(insets.bottom),
				}}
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

				{/* MAPA: opens the A-17 map of the animals to challenge */}
				<MapPreviewCard
					zones={zoodeckMap.data?.zones}
					onOpenMap={() => router.push('/deck/map')}
				/>

				{/* PAQUETE SIN CONEXIÓN: prepared at home for the visit */}
				{prompts.mobileNoticeVisible && (
					<Notice
						tone='warning'
						title={s.duel.saveDataTitle}
						message={s.duel.saveDataMessage}
						className='mt-6'
					/>
				)}
				<OfflinePackCard
					className={prompts.mobileNoticeVisible ? 'mt-3' : 'mt-6'}
				/>

				{/* MI COLECCIÓN */}
				<View className='mt-6'>
					<SectionTitle
						title={s.duel.myCollection}
						subtitle={
							cards.data ? s.duel.ownedOfTotal(owned, total) : undefined
						}
						trailing={
							<TextLink
								label={s.duel.seeAll}
								onPress={() => router.push('/deck')}
							/>
						}
					/>

					<QueryView
						query={cards}
						loadingMessage={s.duel.loadingCollection}
						loadingLayout='tiles'
						errorTitle={s.duel.collectionError}
						isEmpty={(data) => data.length === 0}
						empty={{
							icon: Cards01Icon,
							title: s.duel.noCardsTitle,
							message: s.duel.noCardsMessage,
						}}
					>
						{(data) => (
							<CardGrid
								cards={ownedFirst(data).slice(0, COLLECTION_PREVIEW)}
								columns={3}
								gapClassName='gap-2'
								renderCard={(card) => (
									<CollectionTile
										card={card}
										onPress={
											card.encountered
												? () => router.push(`/deck/${card.id}`)
												: undefined
										}
									/>
								)}
							/>
						)}
					</QueryView>
				</View>

				{/* Debug mode only (EXPO_PUBLIC_ZOODECK_QUIZ_DEBUG=1). */}
				{ZOODECK_QUIZ_DEBUG && (
					<ListCard
						className='mt-6'
						tone='hoja'
						icon={Bug01Icon}
						title={s.duel.debugTitle}
						description={s.duel.debugDescription}
						onPress={() => router.push('/duel/debug')}
					/>
				)}

				{/* DUELOS: the dark card stays the primary game action; the QR card
				    above it is the secondary (Niebla card, Esmeralda chevron). */}
				<ListCard
					className='mt-6'
					icon={QrCodeScanIcon}
					title={s.duel.scanQr}
					description={s.duel.scanQrDescription}
					onPress={() => router.push('/duel/scan')}
				/>
				<ListCard
					className='mt-3'
					tone='dark'
					icon={SwordsIcon}
					title={s.duel.duels}
					description={s.duel.duelsDescription}
					onPress={() => router.push('/deck/map')}
				/>
			</ScrollView>

			<OfflinePackIntroModal
				visible={prompts.introVisible}
				size={formatBytes(packBytes)}
				cellular={prompts.isCellular}
				onDownload={prompts.download}
				onLater={prompts.later}
			/>

			<SeasonDismissedToast visible={seasonToast} onHide={hideSeasonToast} />
		</SafeAreaView>
	)
}
