import {
	DashboardSpeed01Icon,
	HardDriveIcon,
	LanguageSquareIcon,
	PaintBoardIcon,
	Rotate360Icon,
	VrGlassesIcon,
} from '@hugeicons/core-free-icons'
import { router, useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { ScrollView, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { SettingChoiceSheet } from '@/components/settings/SettingChoiceSheet'
import { Badge } from '@/components/ui/Badge'
import { ListCard } from '@/components/ui/ListCard'
import { Notice } from '@/components/ui/Notice'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { ScreenHeader } from '@/components/ui/TabHeader'
import { TopBar } from '@/components/ui/TopBar'
import { useAnimalView } from '@/hooks/useAnimalView'
import { useArAvailability } from '@/hooks/useArAvailability'
import { useArPlacement } from '@/hooks/useArPlacement'
import { useGraphicsQuality } from '@/hooks/useGraphicsQuality'
import { useLanguage } from '@/hooks/useLanguage'
import { useScrolled } from '@/hooks/useScrolled'
import { useStorageUsage } from '@/hooks/useStorageUsage'
import { useScrollBottomSpace } from '@/theme/layout'
import type { ThemeMode } from '@/types/settings'
import { formatBytes } from '@/utils/format'
import {
	animalViewOptions,
	arPlacementOptions,
	graphicsOptions,
	languageOptions,
	optionLabel,
	themeOptions,
} from '@/utils/settings'

type Sheet = 'language' | 'theme' | 'view' | 'placement' | null

// App preferences. "Idioma" switches the app at once; "Vista de los
// animales", "Colocación del animal" and "Calidad gráfica" (its own screen)
// are saved and used by AR and the 360° view. The theme is still a draft:
// the choice lives only while the screen is open and doesn't change the app
// yet.
export default function SettingsScreen() {
	const s = useStrings()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const bottomSpace = useScrollBottomSpace(32)
	// The camera isn't needed just to know whether AR exists.
	const availability = useArAvailability({ camera: false })
	const noAr = availability === 'unsupported'

	const [sheet, setSheet] = useState<Sheet>(null)
	const { language, setLanguage } = useLanguage()
	const [theme, setTheme] = useState<ThemeMode>('light')
	// null while they're read: the rows show no value yet.
	const { view, setView, reload: reloadView } = useAnimalView()
	const { placement, setPlacement } = useArPlacement()
	// Chosen on its own screen: read again when coming back from it.
	const { quality: graphics, reload: reloadGraphics } = useGraphicsQuality()
	const { categories, reload: reloadStorage } = useStorageUsage()

	useFocusEffect(
		useCallback(() => {
			reloadGraphics()
			// A viewer's switch changes it too.
			reloadView()
			// Freed or downloaded on the storage and pack screens.
			reloadStorage()
		}, [reloadGraphics, reloadView, reloadStorage]),
	)

	const used = categories.reduce((sum, item) => sum + item.bytes, 0)
	const closeSheet = () => setSheet(null)
	// Badge is self-start; the wrapper centres it with the chevron.
	const soon = (
		<View>
			<Badge tone='neutral' label={s.common.comingSoon} />
		</View>
	)

	return (
		<ScreenBackground>
			<TopBar
				onBack={() => router.back()}
				title={s.settings.title}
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
					title={s.settings.title}
					subtitle={s.settings.subtitle}
					className='mb-6'
					onLayout={onTitleLayout}
				/>

				{/* GENERAL */}
				<SectionTitle title={s.settings.general} />
				<View className='gap-3'>
					<ListCard
						icon={LanguageSquareIcon}
						title={s.settings.language}
						description={
							language ? optionLabel(languageOptions(s), language) : undefined
						}
						onPress={language ? () => setSheet('language') : undefined}
					/>
					<ListCard
						icon={PaintBoardIcon}
						title={s.settings.appearance}
						description={optionLabel(themeOptions(s), theme)}
						trailing={soon}
						onPress={() => setSheet('theme')}
					/>
				</View>

				{/* AR Y 3D */}
				<SectionTitle title={s.settings.arAnd3d} className='mb-3 mt-6' />
				{noAr && (
					<Notice
						tone='warning'
						title={s.settings.noArTitle}
						message={s.settings.noArMessage}
						className='mb-3'
					/>
				)}
				<View className='gap-3'>
					<ListCard
						icon={view === '360' || noAr ? Rotate360Icon : VrGlassesIcon}
						title={s.settings.animalView}
						description={
							noAr
								? s.settings.animalViewNoAr
								: view
									? optionLabel(animalViewOptions(s), view)
									: undefined
						}
						onPress={noAr || !view ? undefined : () => setSheet('view')}
					/>
					<ListCard
						icon={VrGlassesIcon}
						title={s.settings.placement}
						description={
							noAr
								? s.settings.placementUnavailable
								: placement
									? optionLabel(arPlacementOptions(s), placement)
									: undefined
						}
						onPress={
							noAr || !placement ? undefined : () => setSheet('placement')
						}
					/>
					<ListCard
						icon={DashboardSpeed01Icon}
						title={s.settings.graphics}
						description={
							graphics ? optionLabel(graphicsOptions(s), graphics) : undefined
						}
						onPress={() => router.push('/settings/graphics')}
					/>
				</View>

				{/* ALMACENAMIENTO */}
				<SectionTitle title={s.settings.storage} className='mb-3 mt-6' />
				<ListCard
					icon={HardDriveIcon}
					title={s.settings.spaceAndDownloads}
					description={s.settings.inUse(formatBytes(used))}
					onPress={() => router.push('/settings/storage')}
				/>
			</ScrollView>

			{language && (
				<SettingChoiceSheet
					visible={sheet === 'language'}
					title={s.settings.language}
					description={s.settings.languageNote || undefined}
					options={languageOptions(s)}
					value={language}
					onChange={setLanguage}
					onClose={closeSheet}
				/>
			)}
			<SettingChoiceSheet
				visible={sheet === 'theme'}
				title={s.settings.appearance}
				description={s.settings.appearanceSoon}
				options={themeOptions(s)}
				value={theme}
				onChange={setTheme}
				onClose={closeSheet}
			/>
			{view && (
				<SettingChoiceSheet
					visible={sheet === 'view'}
					title={s.settings.animalView}
					description={s.settings.animalViewDescription}
					options={animalViewOptions(s)}
					value={view}
					onChange={setView}
					onClose={closeSheet}
				/>
			)}
			{placement && (
				<SettingChoiceSheet
					visible={sheet === 'placement'}
					title={s.settings.placement}
					description={s.settings.placementDescription}
					options={arPlacementOptions(s)}
					value={placement}
					onChange={setPlacement}
					onClose={closeSheet}
				/>
			)}
		</ScreenBackground>
	)
}
