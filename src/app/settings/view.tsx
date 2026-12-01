import { router } from 'expo-router'
import { ScrollView, Text, View } from 'react-native'

import { SettingOptionCard } from '@/components/settings/SettingOptionCard'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { ScreenHeader } from '@/components/ui/TabHeader'
import { TopBar } from '@/components/ui/TopBar'
import { useAnimalView } from '@/hooks/useAnimalView'
import { useScrolled } from '@/hooks/useScrolled'
import { useStrings } from '@/hooks/useStrings'
import { ANIMAL_VIEW_DEFAULTS } from '@/services/preferences'
import { useScrollBottomSpace } from '@/theme/layout'
import type { AnimalView } from '@/types/settings'
import { animalViewOptions } from '@/utils/settings'

// "Vista de los animales": AR or the 360° view, chosen apart for cards and
// for duels (useAnimalView). Only reachable on phones with ARCore; without
// it Configuración's row says there's nothing to choose.
export default function AnimalViewSettingsScreen() {
	const s = useStrings()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const bottomSpace = useScrollBottomSpace(32)
	const cards = useAnimalView('cards')
	const duels = useAnimalView('duel')
	const options = animalViewOptions(s)

	// Each section marks its own default, so the difference reads at once.
	const choices = (
		value: AnimalView | null,
		onChange: (view: AnimalView) => void,
		recommended: AnimalView,
	) =>
		value && (
			<View accessibilityRole='radiogroup' className='gap-3'>
				{options.map((option) => (
					<SettingOptionCard
						key={option.value}
						option={
							option.value === recommended
								? {
										...option,
										badge: s.settings.recommended,
										badgeTone: 'neutral',
									}
								: option
						}
						selected={option.value === value}
						onPress={() => onChange(option.value)}
					/>
				))}
			</View>
		)

	return (
		<ScreenBackground>
			<TopBar
				onBack={() => router.back()}
				title={s.settings.animalView}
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
					title={s.settings.animalView}
					subtitle={s.settings.animalViewSubtitle}
					className='mb-2'
					onLayout={onTitleLayout}
				/>

				<SectionTitle title={s.settings.cardsView} className='mt-4' />
				<Text className='text-meta mb-3 mt-1'>{s.settings.cardsViewNote}</Text>
				{choices(cards.view, cards.setView, ANIMAL_VIEW_DEFAULTS.cards)}

				<SectionTitle title={s.settings.duelsView} className='mt-6' />
				<Text className='text-meta mb-3 mt-1'>{s.settings.duelsViewNote}</Text>
				{choices(duels.view, duels.setView, ANIMAL_VIEW_DEFAULTS.duel)}
			</ScrollView>
		</ScreenBackground>
	)
}
