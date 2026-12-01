import { router } from 'expo-router'
import * as Device from 'expo-device'
import { useState } from 'react'
import { ScrollView, Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { GraphicsLoadFooter } from '@/components/settings/GraphicsLoadFooter'
import { SettingOptionCard } from '@/components/settings/SettingOptionCard'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { ScreenHeader } from '@/components/ui/TabHeader'
import { Toggle } from '@/components/ui/Toggle'
import { TopBar } from '@/components/ui/TopBar'
import { useGraphicsQuality } from '@/hooks/useGraphicsQuality'
import { useScrolled } from '@/hooks/useScrolled'
import type { GraphicsEffects } from '@/types/settings'
import {
	autoGraphicsLevel,
	graphicsOptions,
	graphicsLoad,
	resolveGraphics,
} from '@/utils/settings'

const DEVICE = {
	totalMemory: Device.totalMemory,
}

// "Calidad gráfica": the level on top, and below it every effect it turns
// on (Automática shows what this phone gets). A level fills the switches;
// touching a switch makes it Personalizada, which keeps the user's mix.
// Saved per device; AR and the 360° view read it when they open.
export default function GraphicsSettingsScreen() {
	const s = useStrings()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	// Until the pinned footer is measured, room for its usual height.
	const [footerHeight, setFooterHeight] = useState(160)
	// Null while read: the levels and switches show once known.
	const { quality, custom, setQuality, setCustom } = useGraphicsQuality()
	const effects =
		quality && custom ? resolveGraphics(quality, custom, DEVICE) : null

	// Automática says which level this phone gets.
	const autoLabel = s.settings.graphicsLevels[autoGraphicsLevel(DEVICE)].label
	const options = graphicsOptions(s).map((option) =>
		option.value === 'auto'
			? { ...option, description: s.settings.graphicsAutoPicks(autoLabel) }
			: option,
	)

	const set = (key: keyof GraphicsEffects) => (value: boolean) => {
		if (effects) setCustom({ ...effects, [key]: value })
	}

	return (
		<ScreenBackground>
			<TopBar
				onBack={() => router.back()}
				title={s.settings.graphics}
				showTitle={pastTitle}
				scrolled={scrolled}
			/>

			<ScrollView
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='flex-1'
				contentContainerClassName='px-5 pt-2'
				contentContainerStyle={{ paddingBottom: footerHeight + 24 }}
			>
				<ScreenHeader
					title={s.settings.graphics}
					subtitle={s.settings.graphicsSubtitle}
					className='mb-6'
					onLayout={onTitleLayout}
				/>

				{effects && (
					<>
						<View accessibilityRole='radiogroup' className='gap-3'>
							{options.map((option) => (
								<SettingOptionCard
									key={option.value}
									option={option}
									selected={option.value === quality}
									onPress={() => setQuality(option.value)}
								/>
							))}
						</View>

						{/* AR */}
						<SectionTitle title={s.settings.ar} className='mb-3 mt-6' />
						<View className='gap-3'>
							<Toggle
								label={s.settings.daylight}
								description={s.settings.daylightDescription}
								value={effects.arDaylight}
								onValueChange={set('arDaylight')}
							/>
							<Toggle
								label={s.settings.floorShadow}
								description={s.settings.arShadowDescription}
								value={effects.arLiveShadow}
								onValueChange={set('arLiveShadow')}
							/>
							<Toggle
								label={s.settings.blob}
								description={s.settings.blobDescription}
								value={effects.arBlob}
								onValueChange={set('arBlob')}
							/>
						</View>

						{/* 360° */}
						<SectionTitle title={s.settings.view360} className='mb-3 mt-6' />
						<View className='gap-3'>
							<Toggle
								label={s.settings.scenario}
								description={s.settings.scenarioDescription}
								value={effects.view360Scenario}
								onValueChange={set('view360Scenario')}
							/>
							<Toggle
								label={s.settings.floorShadow}
								description={
									effects.view360Scenario
										? s.settings.shadow360Description
										: s.settings.shadow360NeedsScenario
								}
								value={effects.view360LiveShadow}
								onValueChange={set('view360LiveShadow')}
								disabled={!effects.view360Scenario}
							/>
						</View>

						<Text className='text-meta mt-5'>{s.settings.graphicsNote}</Text>
					</>
				)}
			</ScrollView>

			{effects && (
				<GraphicsLoadFooter
					load={graphicsLoad(effects)}
					onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}
				/>
			)}
		</ScreenBackground>
	)
}
