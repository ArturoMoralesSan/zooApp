import { Album02Icon, SquareLock02Icon } from '@hugeicons/core-free-icons'
import { router } from 'expo-router'
import { useMemo, useState } from 'react'
import { SectionList, Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { CreditAssetCard } from '@/components/about/CreditAssetCard'
import { Chip } from '@/components/ui/Chip'
import { Icon } from '@/components/ui/Icon'
import { QueryView } from '@/components/ui/QueryView'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { ScreenHeader } from '@/components/ui/TabHeader'
import { TopBar } from '@/components/ui/TopBar'
import { useCreditSectionName, useCredits } from '@/hooks/useCredits'
import { useScrolled } from '@/hooks/useScrolled'
import colors from '@/theme/colors'
import { useScrollBottomSpace } from '@/theme/layout'
import type { CreditsSection } from '@/types/credits'
import { groupCredits, type CreditGroup } from '@/utils/credits'

type Kind = CreditsSection['type']

type Filter = 'all' | Kind

const FILTER_LABELS = {
	all: 'all',
	card: 'cards',
	species: 'species',
} as const

const FILTERS: { key: Filter; kinds: Kind[] }[] = [
	{ key: 'all', kinds: ['card', 'species'] },
	{ key: 'card', kinds: ['card'] },
	{ key: 'species', kinds: ['species'] },
]

type Section = {
	key: string
	title: string
	hidden: boolean
	count: number
	// The first section of each kind heads its block ("Tarjetas",
	// "Especies") when both are listed.
	block: Kind | null
	data: CreditGroup[]
}

function hasBothKinds(data: CreditsSection[]) {
	return new Set(data.map((section) => section.type)).size > 1
}

// Who made each card's images and 3D model and each species photo: one
// section per card or species, one block per asset or photo. Cards not won
// yet keep their name hidden.
export default function CreditsScreen() {
	const s = useStrings()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const bottomSpace = useScrollBottomSpace(32)
	const credits = useCredits()
	const sectionName = useCreditSectionName()
	const [filter, setFilter] = useState<Filter>('all')

	const toSections = useMemo(() => {
		const kinds = FILTERS.find((item) => item.key === filter)?.kinds ?? []

		return (data: CreditsSection[]): Section[] => {
			const shown = data.filter((section) => kinds.includes(section.type))
			const mixed = new Set(shown.map((section) => section.type)).size > 1

			return shown.map((section, index) => {
				const name = sectionName(section)
				const id =
					section.type === 'card' ? section.card.id : section.species.id

				return {
					key: `${section.type}-${id}`,
					title: name ?? s.pack.hiddenCard,
					hidden: name === null,
					count: section.credits.length,
					block:
						mixed && shown[index - 1]?.type !== section.type
							? section.type
							: null,
					data: groupCredits(section.credits),
				}
			})
		}
	}, [filter, sectionName, s])

	return (
		<ScreenBackground>
			<TopBar
				onBack={() => router.back()}
				title={s.about.contentCredits}
				showTitle={pastTitle}
				scrolled={scrolled}
			/>

			<QueryView
				query={credits}
				loadingMessage={s.about.loadingCredits}
				errorTitle={s.about.creditsError}
				isEmpty={(data) => data.length === 0}
				empty={{
					icon: Album02Icon,
					title: s.about.noCredits,
				}}
				className='mx-5 mt-4'
			>
				{(data) => (
					<SectionList<CreditGroup, Section>
						sections={toSections(data)}
						keyExtractor={(group) => group.key}
						onScroll={onScroll}
						scrollEventThrottle={16}
						stickySectionHeadersEnabled={false}
						className='flex-1'
						contentContainerClassName='px-5 pt-2'
						contentContainerStyle={{ paddingBottom: bottomSpace }}
						ListHeaderComponent={
							<View className='mb-2'>
								<ScreenHeader
									title={s.about.contentCredits}
									subtitle={s.about.creditsSubtitle}
									className='mb-4'
									onLayout={onTitleLayout}
								/>
								{/* Filters only help when there are both kinds. */}
								{hasBothKinds(data) && (
									<View
										accessibilityRole='radiogroup'
										className='flex-row flex-wrap gap-2'
									>
										{FILTERS.map((item) => (
											<Chip
												key={item.key}
												label={s.about.filters[FILTER_LABELS[item.key]]}
												selected={filter === item.key}
												onPress={() => setFilter(item.key)}
											/>
										))}
									</View>
								)}
							</View>
						}
						renderSectionHeader={({ section }) => (
							<>
								{section.block && (
									<Text
										className='text-overline -mb-3 mt-8'
										accessibilityRole='header'
									>
										{s.about.filters[FILTER_LABELS[section.block]]}
									</Text>
								)}
								<SectionTitle
									title={section.title}
									subtitle={
										section.hidden
											? s.about.winToSee
											: s.about.creditCount(section.count)
									}
									trailing={
										section.hidden ? (
											<Icon icon={SquareLock02Icon} color={colors.apagado} />
										) : undefined
									}
									className='mb-3 mt-6'
								/>
							</>
						)}
						renderItem={({ item }) => (
							<CreditAssetCard group={item} className='mb-3' />
						)}
					/>
				)}
			</QueryView>
		</ScreenBackground>
	)
}
