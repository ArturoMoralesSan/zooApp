import { Text, View } from 'react-native'

import { Divider } from '@/components/ui/Divider'

type AuthOrDividerProps = {
	label: string
	className?: string
}

// "──── o ────" between the email form and "Continuar con Google".
export function AuthOrDivider({ label, className = '' }: AuthOrDividerProps) {
	return (
		<View className={`flex-row items-center gap-3 ${className}`}>
			<Divider className='flex-1' />
			<Text className='text-meta text-tinta-2'>{label}</Text>
			<Divider className='flex-1' />
		</View>
	)
}
