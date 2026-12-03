import {
	Agreement01Icon,
	Album02Icon,
	LegalDocument01Icon,
	UserShield01Icon,
} from '@hugeicons/core-free-icons'
import Constants from 'expo-constants'
import { router } from 'expo-router'
import { Fragment } from 'react'
import { Image, ScrollView, Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { Card } from '@/components/ui/Card'
import { Divider } from '@/components/ui/Divider'
import { ListCard } from '@/components/ui/ListCard'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { TopBar } from '@/components/ui/TopBar'
import { useScrolled } from '@/hooks/useScrolled'
import { openLegalPage } from '@/services/legal'
import { useScrollBottomSpace } from '@/theme/layout'
import { TEAM } from '@/utils/about'

// About the app: who made it, the way to the content credits and the
// licences, and the legal texts (opened from the landing site).
export default function AboutScreen() {
	const s = useStrings()
	const { scrolled, pastTitle, onScroll, onTitleLayout } = useScrolled()
	const bottomSpace = useScrollBottomSpace(32)
	const version = Constants.expoConfig?.version

	return (
		<ScreenBackground>
			<TopBar
				onBack={() => router.back()}
				title={s.about.title}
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
				<View className='mb-6 items-center' onLayout={onTitleLayout}>
					{/* The logo is white (made for the login's photo): on a tile here. */}
					<View className='h-24 w-24 items-center justify-center rounded-3xl bg-esmeralda'>
						<Image
							source={require('../../../assets/images/zooapp-logo.png')}
							resizeMode='contain'
							accessibilityLabel={s.auth.logo}
							className='h-14 w-16'
						/>
					</View>
					<Text className='text-h1 mt-3 text-center' accessibilityRole='header'>
						ZooApp
					</Text>
					<Text className='text-meta mt-1 text-center'>
						{version ? s.about.version(version) : ''}
						{s.about.zoo}
					</Text>
					<Text className='text-body mt-3 text-center text-tinta-2'>
						{s.about.description}
					</Text>
				</View>

				{/* EQUIPO: hidden while TEAM is empty */}
				{TEAM.length > 0 && (
					<View className='mb-6'>
						<SectionTitle
							title={s.about.team}
							subtitle={s.about.teamSubtitle}
						/>
						<Card>
							{TEAM.map((member, index) => (
								<Fragment key={member.name}>
									{index > 0 && <Divider />}
									<Text className='text-h3 text-tinta'>{member.name}</Text>
									{member.roles.map((role) => (
										<Text key={role} className='text-meta mt-1'>
											{s.about.roles[role]}
										</Text>
									))}
								</Fragment>
							))}
						</Card>
					</View>
				)}

				{/* CRÉDITOS */}
				<SectionTitle title={s.about.creditsAndLicenses} className='mb-3' />
				<View className='gap-3'>
					<ListCard
						icon={Album02Icon}
						title={s.about.contentCredits}
						description={s.about.contentCreditsDescription}
						onPress={() => router.push('/about/credits')}
					/>
					<ListCard
						icon={LegalDocument01Icon}
						title={s.about.licenses}
						description={s.about.licensesDescription}
						onPress={() => router.push('/about/licenses')}
					/>
				</View>

				{/* LEGAL */}
				<SectionTitle title={s.about.legal} className='mb-3 mt-6' />
				<View className='gap-3'>
					<ListCard
						icon={UserShield01Icon}
						title={s.about.privacy}
						description={s.about.privacyDescription}
						onPress={() => void openLegalPage('privacy')}
					/>
					<ListCard
						icon={Agreement01Icon}
						title={s.about.terms}
						description={s.about.termsDescription}
						onPress={() => void openLegalPage('terms')}
					/>
				</View>

				<Text className='text-meta mt-6 text-center'>
					{s.about.copyright(new Date().getFullYear())}
				</Text>
			</ScrollView>
		</ScreenBackground>
	)
}
