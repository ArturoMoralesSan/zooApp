import { Tabs } from 'expo-router'

import { useStrings } from '@/hooks/useStrings'
import { TabBar } from '@/components/ui/TabBar'

export default function TabLayout() {
	const s = useStrings()
	return (
		<Tabs
			screenOptions={{
				headerShown: false,
			}}
			tabBar={(props) => <TabBar {...props} />}
		>
			<Tabs.Screen
				name='index'
				options={{
					title: s.explore.tabs.index,
				}}
			/>

			<Tabs.Screen
				name='mizoo'
				options={{
					title: s.explore.tabs.mizoo,
				}}
			/>

			<Tabs.Screen
				name='zoodeek'
				options={{
					title: s.explore.tabs.zoodeek,
				}}
			/>

			<Tabs.Screen
				name='panel'
				options={{
					title: s.explore.tabs.panel,
				}}
			/>

			<Tabs.Screen
				name='ar'
				options={{
					href: null,
				}}
			/>
		</Tabs>
	)
}
