import {
	Cards01Icon,
	CloudDownloadIcon,
	Database01Icon,
	Delete02Icon,
	Image01Icon,
} from '@hugeicons/core-free-icons'
import { router } from 'expo-router'
import { useState } from 'react'
import { ScrollView, Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { StorageUsage } from '@/components/settings/StorageUsage'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ListCard } from '@/components/ui/ListCard'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { ScreenHeader } from '@/components/ui/TabHeader'
import Toast from '@/components/ui/Toast'
import { Toggle } from '@/components/ui/Toggle'
import { TopBar } from '@/components/ui/TopBar'
import { useScrolled } from '@/hooks/useScrolled'
import { useScrollBottomSpace } from '@/theme/layout'
import type { StorageCategory } from '@/types/settings'
import { formatBytes } from '@/utils/format'
import { DRAFT_FREE_BYTES, DRAFT_STORAGE } from '@/utils/settings'

const size = (categories: StorageCategory[], key: StorageCategory['key']) =>
	formatBytes(categories.find((item) => item.key === key)?.bytes ?? 0)

// Everything the app keeps on the phone. Each download keeps its own
// screen (the ZooDeck pack: deck/offline); this one sums them up. Draft:
// placeholder sizes, nothing is saved or deleted.
export default function StorageSettingsScreen() {
	const s = useStrings()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const bottomSpace = useScrollBottomSpace(32)

	const [categories, setCategories] = useState(DRAFT_STORAGE)
	const [cellular, setCellular] = useState(false)
	const [cleared, setCleared] = useState(false)

	const cacheBytes = categories.find((item) => item.key === 'cache')?.bytes ?? 0
	const cardsSize = size(categories, 'cards')
	const photosSize = size(categories, 'photos')

	const clearCache = () => {
		setCategories((current) =>
			current.map((item) =>
				item.key === 'cache' ? { ...item, bytes: 0 } : item,
			),
		)
		setCleared(true)
	}

	return (
		<ScreenBackground>
			<TopBar
				onBack={() => router.back()}
				title={s.settings.storage}
				showTitle={pastTitle}
				scrolled={scrolled}
			/>

			<ScrollView
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='flex-1'
				contentContainerClassName='px-5 pt-2'
				contentContainerStyle={{ paddingBottom: bottomSpace }}
			>
				<ScreenHeader
					title={s.settings.storage}
					subtitle={s.settings.storageSubtitle}
					className='mb-6'
					onLayout={onTitleLayout}
				/>

				<StorageUsage categories={categories} freeBytes={DRAFT_FREE_BYTES} />

				{/* DESCARGAS */}
				<SectionTitle
					title={s.settings.offline}
					subtitle={s.settings.offlineSubtitle}
					className='mb-3 mt-6'
				/>
				<View className='gap-3'>
					<ListCard
						icon={Cards01Icon}
						title={s.settings.zooDeckPack}
						description={s.settings.zooDeckPackDescription(cardsSize)}
						onPress={() => router.push('/deck/offline')}
					/>
					<ListCard
						icon={CloudDownloadIcon}
						title={s.settings.speciesAndMap}
						description={s.settings.speciesAndMapDescription}
						trailing={
							<View>
								<Badge tone='neutral' label={s.common.comingSoon} />
							</View>
						}
					/>
					<Toggle
						label={s.settings.cellular}
						description={s.settings.cellularDescription}
						value={cellular}
						onValueChange={setCellular}
					/>
				</View>

				{/* EN ESTE TELÉFONO */}
				<SectionTitle title={s.settings.onThisPhone} className='mb-3 mt-6' />
				<View className='gap-3'>
					<ListCard
						icon={Image01Icon}
						title={s.settings.photos}
						description={s.settings.photosDescription(photosSize)}
					/>
					<ListCard
						icon={Database01Icon}
						title={s.settings.tempFiles}
						description={s.settings.tempFilesDescription(
							formatBytes(cacheBytes),
						)}
					/>
				</View>

				<Button
					title={s.settings.clearTemp}
					icon={Delete02Icon}
					iconPosition='leading'
					variant='secondary'
					disabled={cacheBytes === 0}
					onPress={clearCache}
					className='mt-4'
				/>

				<Text className='text-meta mt-3 text-center'>
					{s.settings.notDeleted}
				</Text>
			</ScrollView>

			<Toast
				visible={cleared}
				icon={Delete02Icon}
				title={s.settings.clearedTitle}
				message={s.settings.clearedMessage}
				onHide={() => setCleared(false)}
			/>
		</ScreenBackground>
	)
}
