import { Text, View } from 'react-native'

import { Checkbox } from '@/components/ui/Checkbox'
import { InlineLink } from '@/components/ui/InlineLink'
import { useStrings } from '@/hooks/useStrings'
import { openLegalPage } from '@/services/legal'

export type RegisterConsentsValue = {
	ageConfirmed: boolean
	marketing: boolean
	statistics: boolean
}

type RegisterConsentsProps = {
	value: RegisterConsentsValue
	onChange: (value: RegisterConsentsValue) => void
	ageError?: string
	className?: string
}

// What the terms and the privacy notice ask for at sign-up: the age
// declaration (required), the optional uses of the visitor's data (off by
// default) and the links to both texts, shown before the account is created.
export function RegisterConsents({
	value,
	onChange,
	ageError,
	className = '',
}: RegisterConsentsProps) {
	const s = useStrings()
	const set = (patch: Partial<RegisterConsentsValue>) =>
		onChange({ ...value, ...patch })

	return (
		<View className={className}>
			<Checkbox
				label={s.auth.register.age}
				checked={value.ageConfirmed}
				onChange={(ageConfirmed) => set({ ageConfirmed })}
				error={ageError}
			/>

			<Text className='text-overline mb-1 mt-4 text-tinta-2'>
				{s.auth.register.optional}
			</Text>

			<Checkbox
				label={s.auth.register.marketing}
				checked={value.marketing}
				onChange={(marketing) => set({ marketing })}
			/>
			<Checkbox
				label={s.auth.register.statistics}
				checked={value.statistics}
				onChange={(statistics) => set({ statistics })}
			/>

			<Text className='text-meta mt-4 leading-6'>
				{s.auth.register.legalNotice(
					<InlineLink
						key='terms'
						label={s.auth.register.terms}
						onPress={() => void openLegalPage('terms')}
					/>,
					<InlineLink
						key='privacy'
						label={s.auth.register.privacy}
						onPress={() => void openLegalPage('privacy')}
					/>,
				)}
			</Text>
		</View>
	)
}
