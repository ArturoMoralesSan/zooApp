import { Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'

export function RegisterHeader() {
	const s = useStrings()

	return (
		<View className='items-center'>
			<Text className='text-h1 text-center'>{s.auth.register.title}</Text>

			<Text className='text-subtitle mt-2 text-center'>
				{s.auth.register.subtitle}
			</Text>
		</View>
	)
}
