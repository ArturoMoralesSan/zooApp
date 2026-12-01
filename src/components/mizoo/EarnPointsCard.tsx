import {
	Cards01Icon,
	QrCodeScanIcon,
	SwordsIcon,
} from '@hugeicons/core-free-icons'
import type { IconSvgElement } from '@hugeicons/react-native'
import { Fragment } from 'react'
import { Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { Card } from '@/components/ui/Card'
import { Divider } from '@/components/ui/Divider'
import { IconBox } from '@/components/ui/IconBox'
import { TextLink } from '@/components/ui/TextLink'

type EarnPointsCardProps = {
	// Shown only while a points season is active.
	onOpenSeason?: () => void
}

type Step = { icon: IconSvgElement }

// No point values: the zoo sets them per rarity and can change them, and the
// app only knows them during a season (points/season shows those).
const STEPS: Step[] = [
	{
		icon: QrCodeScanIcon,
	},
	{
		icon: SwordsIcon,
	},
	{
		icon: Cards01Icon,
	},
]

// MiZoo's explainer of the one way to earn points in v1: winning duels.
export function EarnPointsCard({ onOpenSeason }: EarnPointsCardProps) {
	const s = useStrings()
	return (
		<Card>
			{STEPS.map(({ icon }, index) => {
				const step = s.mizoo.steps[index]

				return (
					<Fragment key={step.title}>
						{index > 0 && <Divider />}

						<View
							accessible
							accessibilityLabel={s.mizoo.stepLabel(
								index + 1,
								step.title,
								step.text,
							)}
							className='flex-row items-center gap-3'
						>
							<IconBox icon={icon} />

							<View style={{ flex: 1, minWidth: 0 }}>
								<Text className='font-sans-bold text-[14px] text-tinta'>
									{index + 1}. {step.title}
								</Text>
								<Text className='text-meta'>{step.text}</Text>
							</View>
						</View>
					</Fragment>
				)
			})}

			{onOpenSeason && (
				<TextLink
					label={s.mizoo.seeSeason}
					onPress={onOpenSeason}
					className='mt-2 self-start'
				/>
			)}
		</Card>
	)
}
