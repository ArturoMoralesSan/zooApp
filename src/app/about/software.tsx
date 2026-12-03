import { SourceCodeIcon } from '@hugeicons/core-free-icons'
import { router, useLocalSearchParams } from 'expo-router'
import { FlatList } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { ListCard } from '@/components/ui/ListCard'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { ScreenHeader } from '@/components/ui/TabHeader'
import { TopBar } from '@/components/ui/TopBar'
import { useScrolled } from '@/hooks/useScrolled'
import { useScrollBottomSpace } from '@/theme/layout'
import { softwareByLicense } from '@/utils/softwareLicenses'

// The open-source libraries under one licence.
export default function SoftwareScreen() {
	const s = useStrings()
	const { license } = useLocalSearchParams<{ license: string }>()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const bottomSpace = useScrollBottomSpace(32)
	const libraries =
		softwareByLicense().find((group) => group.license === license)?.libraries ??
		[]

	return (
		<ScreenBackground>
			<TopBar
				onBack={() => router.back()}
				title={license}
				showTitle={pastTitle}
				scrolled={scrolled}
			/>

			<FlatList
				data={libraries}
				keyExtractor={(library) => library.name}
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='flex-1'
				contentContainerClassName='gap-3 px-5 pt-2'
				contentContainerStyle={{ paddingBottom: bottomSpace }}
				ListHeaderComponent={
					<ScreenHeader
						title={license}
						subtitle={s.about.libraries(libraries.length)}
						className='mb-1'
						onLayout={onTitleLayout}
					/>
				}
				renderItem={({ item }) => (
					<ListCard
						icon={SourceCodeIcon}
						title={item.name}
						onPress={() =>
							router.push({
								pathname: '/about/library',
								params: { name: item.name, license: item.license },
							})
						}
					/>
				)}
			/>
		</ScreenBackground>
	)
}
