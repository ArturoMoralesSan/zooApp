import { LicenseIcon, SourceCodeIcon } from '@hugeicons/core-free-icons'
import { router } from 'expo-router'
import { useState } from 'react'
import { ScrollView, Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { LicenseSheet } from '@/components/about/LicenseSheet'
import { ListCard } from '@/components/ui/ListCard'
import { QueryView } from '@/components/ui/QueryView'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { SegmentedTabs } from '@/components/ui/SegmentedTabs'
import { ScreenHeader } from '@/components/ui/TabHeader'
import { TopBar } from '@/components/ui/TopBar'
import { useCreditSectionName, useCredits } from '@/hooks/useCredits'
import { useScrolled } from '@/hooks/useScrolled'
import { useScrollBottomSpace } from '@/theme/layout'
import { groupByLicense, type LicenseGroup } from '@/utils/credits'
import { softwareByLicense } from '@/utils/softwareLicenses'

type Tab = 'content' | 'software'

// The licences behind the app: the content's (from the same credits
// response, grouped by licence) and the open-source software's.
export default function LicensesScreen() {
	const s = useStrings()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const bottomSpace = useScrollBottomSpace(32)
	const credits = useCredits()
	const sectionName = useCreditSectionName()
	const [tab, setTab] = useState<Tab>('content')
	const [open, setOpen] = useState<LicenseGroup | null>(null)

	return (
		<ScreenBackground>
			<TopBar
				onBack={() => router.back()}
				title={s.about.licenses}
				showTitle={pastTitle}
				scrolled={scrolled}
			/>

			<ScrollView
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='flex-1'
				contentContainerClassName='grow px-5 pt-2'
				contentContainerStyle={{ paddingBottom: bottomSpace }}
			>
				<ScreenHeader
					title={s.about.licenses}
					subtitle={s.about.licensesSubtitle}
					className='mb-4'
					onLayout={onTitleLayout}
				/>

				<SegmentedTabs
					tabs={[
						{ key: 'content', label: s.about.content },
						{ key: 'software', label: s.about.software },
					]}
					value={tab}
					onChange={setTab}
					className='mb-4'
				/>

				{tab === 'content' ? (
					<QueryView
						query={credits}
						loadingMessage={s.about.loadingLicenses}
						errorTitle={s.about.licensesError}
						isEmpty={(data) => data.length === 0}
						empty={{
							icon: LicenseIcon,
							title: s.about.noLicenses,
						}}
					>
						{(data) => (
							<View className='gap-3'>
								<Text className='text-meta'>{s.about.tapLicense}</Text>

								{groupByLicense(
									data,
									(section) => sectionName(section) ?? s.pack.hiddenCard,
								).map((group) => (
									<ListCard
										key={group.key}
										icon={LicenseIcon}
										title={group.license.short_name}
										description={`${group.license.name} · ${s.about.works(
											group.uses.length,
										)}`}
										onPress={() => setOpen(group)}
									/>
								))}
							</View>
						)}
					</QueryView>
				) : (
					<View className='gap-3'>
						<Text className='text-meta'>{s.about.tapSoftwareLicense}</Text>

						{softwareByLicense().map(({ license, libraries }) => (
							<ListCard
								key={license}
								icon={SourceCodeIcon}
								title={license}
								description={s.about.libraries(libraries.length)}
								onPress={() =>
									router.push({
										pathname: '/about/software',
										params: { license },
									})
								}
							/>
						))}
					</View>
				)}
			</ScrollView>

			<LicenseSheet group={open} onClose={() => setOpen(null)} />
		</ScreenBackground>
	)
}
