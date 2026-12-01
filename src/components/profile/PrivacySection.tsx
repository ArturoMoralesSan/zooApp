import { Delete02Icon } from '@hugeicons/core-free-icons'
import { View } from 'react-native'

import { Card } from '@/components/ui/Card'
import { ListCard } from '@/components/ui/ListCard'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { TextLink } from '@/components/ui/TextLink'
import { Toggle } from '@/components/ui/Toggle'
import { openLegalPage } from '@/services/legal'
import type { ConsentKey } from '@/types/user'

type PrivacySectionProps = {
	marketing: boolean
	statistics: boolean
	// The consent being saved; both switches wait for it.
	savingConsent: ConsentKey | null
	onConsentChange: (key: ConsentKey, value: boolean) => void
	onDeleteAccount: () => void
}

// Same wording as the sign-up checkboxes (RegisterConsents), so the user
// recognises what they accepted.
export function PrivacySection({
	marketing,
	statistics,
	savingConsent,
	onConsentChange,
	onDeleteAccount,
}: PrivacySectionProps) {
	return (
		<View className='px-5 pb-12'>
			<Card>
				<SectionTitle
					title='Privacidad'
					subtitle='Decide para qué podemos usar tus datos. Puedes cambiarlo cuando quieras.'
				/>

				<View className='gap-3'>
					<Toggle
						label='Novedades y promociones'
						description='Quiero recibir promociones, eventos y novedades del zoológico.'
						value={marketing}
						disabled={savingConsent !== null}
						onValueChange={(value) =>
							onConsentChange('marketing_consent', value)
						}
					/>

					<Toggle
						label='Estadísticas de uso'
						description='Permito usar estadísticas de mi uso de la app para mejorarla.'
						value={statistics}
						disabled={savingConsent !== null}
						onValueChange={(value) =>
							onConsentChange('statistics_consent', value)
						}
					/>
				</View>

				<TextLink
					label='Aviso de privacidad'
					onPress={() => void openLegalPage('privacy')}
					className='mt-2 self-start'
				/>
			</Card>

			<ListCard
				title='Eliminar cuenta'
				description='Borra tu cuenta y tus datos de forma permanente.'
				icon={Delete02Icon}
				iconTone='danger'
				onPress={onDeleteAccount}
				className='mt-4'
			/>
		</View>
	)
}
