import {
	Cards01Icon,
	Database01Icon,
	Delete02Icon,
} from '@hugeicons/core-free-icons'
import { router, useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { ScrollView, Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { StorageUsage } from '@/components/settings/StorageUsage'
import { Button } from '@/components/ui/Button'
import { ListCard } from '@/components/ui/ListCard'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { ScreenHeader } from '@/components/ui/TabHeader'
import Toast from '@/components/ui/Toast'
import { Toggle } from '@/components/ui/Toggle'
import { TopBar } from '@/components/ui/TopBar'
import { useScrolled } from '@/hooks/useScrolled'
import { useStorageUsage } from '@/hooks/useStorageUsage'
import { getCellularUpdates, setCellularUpdates } from '@/services/pack'
import { useScrollBottomSpace } from '@/theme/layout'
import type { StorageCategory } from '@/types/settings'
import { formatBytes } from '@/utils/format'

const bytesOf = (categories: StorageCategory[], key: StorageCategory['key']) =>
	categories.find((item) => item.key === key)?.bytes ?? 0

// Everything the app keeps on the phone. Each download keeps its own
// screen (the ZooDeck pack: deck/offline); this one sums them up and
// frees the temporary files.
export default function StorageSettingsScreen() {
	const s = useStrings()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const bottomSpace = useScrollBottomSpace(32)
	const { categories, freeBytes, reload, clearTemp } = useStorageUsage()

	const [cellular, setCellular] = useState(false)
	const [clearing, setClearing] = useState(false)
	const [cleared, setCleared] = useState(false)

	// The pack screen changes both: read them again when coming back.
	useFocusEffect(
		useCallback(() => {
			reload()
			void getCellularUpdates().then(setCellular)
		}, [reload]),
	)

	const cardsBytes = bytesOf(categories, 'cards')
	const cacheBytes = bytesOf(categories, 'cache')

	const toggleCellular = (value: boolean) => {
		setCellular(value)
		void setCellularUpdates(value)
	}

	const clearCache = async () => {
		setClearing(true)
		await clearTemp()
		setClearing(false)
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

				<StorageUsage categories={categories} freeBytes={freeBytes} />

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
						description={s.settings.zooDeckPackDescription(
							formatBytes(cardsBytes),
						)}
						onPress={() => router.push('/deck/offline')}
					/>
					<Toggle
						label={s.pack.useCellular}
						description={s.pack.useCellularDescription}
						value={cellular}
						onValueChange={toggleCellular}
					/>
				</View>

				{/* EN ESTE TELÉFONO */}
				<SectionTitle title={s.settings.onThisPhone} className='mb-3 mt-6' />
				<ListCard
					icon={Database01Icon}
					title={s.settings.tempFiles}
					description={s.settings.tempFilesDescription(formatBytes(cacheBytes))}
				/>

				<Button
					title={s.settings.clearTemp}
					icon={Delete02Icon}
					iconPosition='leading'
					variant='secondary'
					disabled={cacheBytes === 0}
					loading={clearing}
					onPress={() => void clearCache()}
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
