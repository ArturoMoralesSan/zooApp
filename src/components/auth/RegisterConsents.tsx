import { Text, View } from 'react-native'

import { Checkbox } from '@/components/ui/Checkbox'
import { TextLink } from '@/components/ui/TextLink'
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
	const set = (patch: Partial<RegisterConsentsValue>) =>
		onChange({ ...value, ...patch })

	return (
		<View className={className}>
			<Checkbox
				label='Tengo 13 años o más. Si soy menor de edad, cuento con la autorización de mi madre, padre o tutor.'
				checked={value.ageConfirmed}
				onChange={(ageConfirmed) => set({ ageConfirmed })}
				error={ageError}
			/>

			<Text className='text-overline mb-1 mt-4 text-tinta-2'>Opcional</Text>

			<Checkbox
				label='Quiero recibir promociones, eventos y novedades del zoológico.'
				checked={value.marketing}
				onChange={(marketing) => set({ marketing })}
			/>
			<Checkbox
				label='Permito usar estadísticas de mi uso de la app para mejorarla.'
				checked={value.statistics}
				onChange={(statistics) => set({ statistics })}
			/>

			<Text className='text-meta mt-4'>
				Al crear tu cuenta aceptas los Términos y condiciones y el Aviso de
				privacidad.
			</Text>
			<View className='flex-row flex-wrap gap-x-4'>
				<TextLink
					label='Términos y condiciones'
					onPress={() => void openLegalPage('terms')}
				/>
				<TextLink
					label='Aviso de privacidad'
					onPress={() => void openLegalPage('privacy')}
				/>
			</View>
		</View>
	)
}
