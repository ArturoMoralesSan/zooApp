import {
	BatteryFullIcon,
	BatteryLowIcon,
	DashboardSpeed01Icon,
} from '@hugeicons/core-free-icons'
import { Text, View, type LayoutChangeEvent } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useStrings } from '@/hooks/useStrings'
import { IconBox } from '@/components/ui/IconBox'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { getFooterBottomPadding } from '@/theme/layout'
import type { GraphicsLoad } from '@/utils/settings'

type GraphicsLoadFooterProps = {
	load: GraphicsLoad
	// Its height, so the screen can scroll its last item above it.
	onLayout?: (event: LayoutChangeEvent) => void
}

const LEVELS = {
	low: BatteryFullIcon,
	medium: DashboardSpeed01Icon,
	high: BatteryLowIcon,
}

// Pinned under "Calidad gráfica": how much the chosen effects ask of the
// phone, in view while the user flips the switches.
export function GraphicsLoadFooter({
	load,
	onLayout,
}: GraphicsLoadFooterProps) {
	const s = useStrings()
	const insets = useSafeAreaInsets()
	const level = s.settings.load[load.level]

	return (
		<View
			onLayout={onLayout}
			accessibilityLiveRegion='polite'
			className='absolute bottom-0 left-0 right-0 border-t-1.5 border-t-card-border bg-blanco px-5 pt-4'
			style={{ paddingBottom: getFooterBottomPadding(insets.bottom) }}
		>
			<View className='flex-row items-center gap-3'>
				<IconBox icon={LEVELS[load.level]} tone='accent' />
				<View style={{ flex: 1, minWidth: 0 }}>
					<Text className='text-overline'>{s.settings.estimatedLoad}</Text>
					<Text className='text-h3 text-tinta'>{level.label}</Text>
				</View>
			</View>
			<ProgressBar
				progress={load.share}
				className='mt-3'
				accessibilityLabel={s.settings.estimatedLoadLabel(level.label)}
			/>
			<Text className='text-meta mt-2'>{level.hint}</Text>
		</View>
	)
}
