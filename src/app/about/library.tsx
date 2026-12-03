import { router, useLocalSearchParams } from 'expo-router'
import { useMemo } from 'react'
import { FlatList, Linking, Text } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { ScreenHeader } from '@/components/ui/TabHeader'
import { TextLink } from '@/components/ui/TextLink'
import { TopBar } from '@/components/ui/TopBar'
import { useScrolled } from '@/hooks/useScrolled'
import { useScrollBottomSpace } from '@/theme/layout'
import { findLibrary, licenseParagraphs } from '@/utils/softwareLicenses'

// One library's licence text, in its original language. A list, since a few
// are very long.
export default function LibraryScreen() {
	const s = useStrings()
	const { name, license } = useLocalSearchParams<{
		name: string
		license: string
	}>()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const bottomSpace = useScrollBottomSpace(32)
	const library = findLibrary(name, license)
	const paragraphs = useMemo(
		() => (library ? licenseParagraphs(library) : []),
		[library],
	)
	const url = library?.url

	return (
		<ScreenBackground>
			<TopBar
				onBack={() => router.back()}
				title={name}
				showTitle={pastTitle}
				scrolled={scrolled}
			/>

			<FlatList
				data={paragraphs}
				keyExtractor={(_, index) => String(index)}
				onScroll={onScroll}
				scrollEventThrottle={16}
				className='flex-1'
				contentContainerClassName='px-5 pt-2'
				contentContainerStyle={{ paddingBottom: bottomSpace }}
				ListHeaderComponent={
					<>
						<ScreenHeader
							title={name}
							subtitle={license}
							className='mb-4'
							onLayout={onTitleLayout}
						/>
						{url && (
							<TextLink
								label={s.about.readLicense}
								onPress={() => void Linking.openURL(url)}
							/>
						)}
					</>
				}
				renderItem={({ item }) => (
					<Text className='text-meta mb-3'>{item}</Text>
				)}
			/>
		</ScreenBackground>
	)
}
