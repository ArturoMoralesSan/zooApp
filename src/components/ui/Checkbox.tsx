import { Tick02Icon } from '@hugeicons/core-free-icons'
import { Pressable, Text, View } from 'react-native'

import { FocusRing, useFocusRing } from '@/components/ui/FocusRing'
import { Icon } from '@/components/ui/Icon'
import colors from '@/theme/colors'

type CheckboxProps = {
	label: string
	checked: boolean
	onChange: (checked: boolean) => void
	error?: string
	className?: string
}

// Form checkbox: a 24px box and its label; the whole row toggles it. The
// check mark (not only the fill) shows the state, and an error shows as text.
export function Checkbox({
	label,
	checked,
	onChange,
	error,
	className = '',
}: CheckboxProps) {
	const { focused, focusProps } = useFocusRing()
	const border = focused
		? 'border-2 border-bosque'
		: `border-1.5 ${error ? 'border-error' : 'border-input-border'}`

	return (
		<View className={className}>
			<View>
				<Pressable
					{...focusProps}
					onPress={() => onChange(!checked)}
					accessibilityRole='checkbox'
					accessibilityLabel={label}
					accessibilityState={{ checked }}
					accessibilityHint={error}
					className='min-h-10 flex-row items-start gap-3 rounded-xl py-2 active:opacity-70'
				>
					<View
						className={`h-6 w-6 items-center justify-center rounded-md ${checked && !focused ? 'border-1.5 border-esmeralda bg-esmeralda' : `${border} ${checked ? 'bg-esmeralda' : 'bg-blanco'}`}`}
					>
						{checked && (
							<Icon icon={Tick02Icon} size={16} color={colors.blanco} />
						)}
					</View>

					<Text className='text-body text-tinta' style={{ flex: 1 }}>
						{label}
					</Text>
				</Pressable>

				<FocusRing visible={focused} radiusClassName='rounded-[15px]' />
			</View>

			{error && <Text className='text-meta ml-9 text-error'>{error}</Text>}
		</View>
	)
}
