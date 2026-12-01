import {
	Cards01Icon,
	QrCodeScanIcon,
	SwordsIcon,
} from '@hugeicons/core-free-icons'
import type { IconSvgElement } from '@hugeicons/react-native'
import { Fragment } from 'react'
import { Text, View } from 'react-native'

import { Card } from '@/components/ui/Card'
import { Divider } from '@/components/ui/Divider'
import { IconBox } from '@/components/ui/IconBox'
import { TextLink } from '@/components/ui/TextLink'

type EarnPointsCardProps = {
	// Shown only while a points season is active.
	onOpenSeason?: () => void
}

type Step = { icon: IconSvgElement; title: string; text: string }

// No point values: the zoo sets them per rarity and can change them, and the
// app only knows them during a season (points/season shows those).
const STEPS: Step[] = [
	{
		icon: QrCodeScanIcon,
		title: 'Encuentra un código QR',
		text: 'Búscalo en el recinto de un animal del zoológico.',
	},
	{
		icon: SwordsIcon,
		title: 'Gana su duelo',
		text: 'Responde las preguntas sobre el animal.',
	},
	{
		icon: Cards01Icon,
		title: 'Captura su tarjeta',
		text: 'Suma puntos y sube de nivel.',
	},
]

// MiZoo's explainer of the one way to earn points in v1: winning duels.
export function EarnPointsCard({ onOpenSeason }: EarnPointsCardProps) {
	return (
		<Card>
			{STEPS.map((step, index) => (
				<Fragment key={step.title}>
					{index > 0 && <Divider />}

					<View
						accessible
						accessibilityLabel={`Paso ${index + 1}: ${step.title}. ${step.text}`}
						className='flex-row items-center gap-3'
					>
						<IconBox icon={step.icon} />

						<View style={{ flex: 1, minWidth: 0 }}>
							<Text className='font-sans-bold text-[14px] text-tinta'>
								{index + 1}. {step.title}
							</Text>
							<Text className='text-meta'>{step.text}</Text>
						</View>
					</View>
				</Fragment>
			))}

			{onOpenSeason && (
				<TextLink
					label='Ver la temporada de puntos'
					onPress={onOpenSeason}
					className='mt-2 self-start'
				/>
			)}
		</Card>
	)
}
