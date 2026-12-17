import { ShippingAddressFields } from '@/components/auth/ShippingAddressFields'
import { useStrings } from '@/hooks/useStrings'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { TextField } from '@/components/ui/TextField'
import type { FormErrors } from '@/types/profile'
import {
	Calendar03Icon,
	Call02Icon,
	Globe02Icon,
	Location01Icon,
	Mail01Icon,
	UserIcon,
} from '@hugeicons/core-free-icons'
import DateTimePicker from '@react-native-community/datetimepicker'
import { Platform, View } from 'react-native'
import { formatDateForApi, parseApiDate } from '@/utils/date'

type PersonalDataSectionProps = {
	name: string
	email: string
	phone: string
	birthDate: string
	city: string
	country: string
	address: string
	postalCode: string
	setName: (value: string) => void
	setEmail: (value: string) => void
	setPhone: (value: string) => void
	setCity: (value: string) => void
	setCountry: (value: string) => void
	setAddress: (value: string) => void
	setPostalCode: (value: string) => void
	errors: FormErrors
	clearFieldError: (field: keyof FormErrors) => void
	showDatePicker: boolean
	setShowDatePicker: (value: boolean) => void
	onDateChange: (_event: unknown, selectedDate?: Date) => void
	saving: boolean
	onSave: () => void
}

export function PersonalDataSection({
	name,
	email,
	phone,
	birthDate,
	city,
	country,
	address,
	postalCode,
	setName,
	setEmail,
	setPhone,
	setCity,
	setCountry,
	setAddress,
	setPostalCode,
	errors,
	clearFieldError,
	showDatePicker,
	setShowDatePicker,
	onDateChange,
	saving,
	onSave,
}: PersonalDataSectionProps) {
	const s = useStrings()
	return (
		<View className='bg-blanco'>
			<View className='px-5 pb-6 pt-1'>
				<Card>
					<SectionTitle
						title={s.profile.personalData}
						subtitle={s.profile.personalDataSubtitle}
						className=''
					/>

					<TextField
						label={s.profile.name}
						icon={UserIcon}
						value={name}
						placeholder={s.profile.namePlaceholder}
						error={errors.name}
						onChangeText={(value) => {
							setName(value)
							clearFieldError('name')
						}}
						autoCapitalize='words'
					/>

					<TextField
						label={s.auth.email}
						icon={Mail01Icon}
						value={email}
						placeholder={s.auth.emailPlaceholder}
						error={errors.email}
						onChangeText={(value) => {
							setEmail(value)
							clearFieldError('email')
						}}
						keyboardType='email-address'
						autoCapitalize='none'
						autoCorrect={false}
					/>

					<TextField
						label={s.profile.phone}
						icon={Call02Icon}
						value={phone}
						placeholder={s.profile.phonePlaceholder}
						error={errors.phone}
						onChangeText={(value) => {
							setPhone(value)
							clearFieldError('phone')
						}}
						keyboardType='phone-pad'
					/>

					<TextField
						label={s.profile.birthDate}
						icon={Calendar03Icon}
						value={birthDate}
						placeholder={s.profile.birthDatePlaceholder}
						error={errors.birth_date}
						onPress={() => setShowDatePicker(true)}
					/>

					{showDatePicker && (
						<DateTimePicker
							value={parseApiDate(formatDateForApi(birthDate))}
							mode='date'
							display={Platform.OS === 'ios' ? 'spinner' : 'default'}
							maximumDate={new Date()}
							onChange={onDateChange}
						/>
					)}

					<TextField
						label={s.profile.city}
						icon={Location01Icon}
						value={city}
						placeholder={s.profile.city}
						error={errors.city}
						onChangeText={(value) => {
							setCity(value)
							clearFieldError('city')
						}}
					/>

					<TextField
						label={s.profile.country}
						icon={Globe02Icon}
						value={country}
						placeholder={s.profile.country}
						error={errors.country}
						onChangeText={(value) => {
							setCountry(value)
							clearFieldError('country')
						}}
					/>

					{/* Optional: where the zoo mails the printed diploma. */}
					<ShippingAddressFields
						address={address}
						postalCode={postalCode}
						errors={errors}
						showHeading={false}
						onAddressChange={(value) => {
							setAddress(value)
							clearFieldError('address')
						}}
						onPostalCodeChange={(value) => {
							setPostalCode(value)
							clearFieldError('postal_code')
						}}
					/>

					<Button
						title={s.profile.save}
						onPress={onSave}
						loading={saving}
						className='mt-8'
					/>
				</Card>
			</View>
		</View>
	)
}
