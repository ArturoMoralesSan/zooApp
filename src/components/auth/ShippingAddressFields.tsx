import { Location01Icon, MailboxIcon } from '@hugeicons/core-free-icons'
import { Text, View } from 'react-native'

import { TextField } from '@/components/ui/TextField'
import { useStrings } from '@/hooks/useStrings'

type ShippingAddressFieldsProps = {
	address: string
	postalCode: string
	errors: { address?: string; postal_code?: string }
	onAddressChange: (value: string) => void
	onPostalCodeChange: (value: string) => void
	// Sign-up shows a short heading saying what it's for; Perfil has its own.
	showHeading?: boolean
}

// Optional address and postal code: where the zoo mails the printed diploma.
// Used on sign-up (email or Google) and in Perfil.
export function ShippingAddressFields({
	address,
	postalCode,
	errors,
	onAddressChange,
	onPostalCodeChange,
	showHeading = true,
}: ShippingAddressFieldsProps) {
	const s = useStrings()

	return (
		<View>
			{showHeading && (
				<View className='mt-5'>
					<Text className='text-h3 text-tinta'>
						{s.auth.address.heading}{' '}
						<Text className='text-meta text-tinta-2'>
							{s.auth.register.optional}
						</Text>
					</Text>
					<Text className='text-meta mt-1 text-tinta-2'>
						{s.auth.address.hint}
					</Text>
				</View>
			)}

			<TextField
				label={s.auth.address.address}
				icon={Location01Icon}
				value={address}
				placeholder={s.auth.address.addressPlaceholder}
				error={errors.address}
				onChangeText={onAddressChange}
				autoCapitalize='words'
				autoComplete='street-address'
				textContentType='fullStreetAddress'
				maxLength={255}
			/>

			<TextField
				label={s.auth.address.postalCode}
				icon={MailboxIcon}
				value={postalCode}
				placeholder={s.auth.address.postalCodePlaceholder}
				error={errors.postal_code}
				onChangeText={(value) => onPostalCodeChange(value.replace(/\D/g, ''))}
				keyboardType='number-pad'
				autoComplete='postal-code'
				textContentType='postalCode'
				maxLength={5}
			/>
		</View>
	)
}
