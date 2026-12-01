import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { TextField, type TextFieldProps } from '@/components/ui/TextField'
import { useStrings } from '@/hooks/useStrings'

type PasswordFieldProps = Omit<
	TextFieldProps,
	'secureTextEntry' | 'renderTrailing' | 'onPress'
> & {
	showLabel?: string
	hideLabel?: string
}

// TextField with a "Ver / Ocultar" text toggle: text, not just an eye icon,
// so the action never depends on recognising a glyph.
export function PasswordField({
	showLabel,
	hideLabel,
	...fieldProps
}: PasswordFieldProps) {
	const s = useStrings()
	const [showPassword, setShowPassword] = useState(false)

	return (
		<TextField
			{...fieldProps}
			secureTextEntry={!showPassword}
			renderTrailing={() => (
				<Pressable
					onPress={() => setShowPassword((value) => !value)}
					className='mr-1.5 h-10 justify-center'
					accessibilityRole='button'
					accessibilityLabel={
						showPassword
							? (hideLabel ?? s.common.hidePassword)
							: (showLabel ?? s.common.showPassword)
					}
				>
					{/* Pressed color from the Pressable, not `active:` on the chip:
					    NativeWind makes an `active:` View a touch target of its own,
					    which swallows the tap before the Pressable sees it. */}
					{({ pressed }) => (
						<View
							className={`h-8 justify-center rounded-lg px-3 ${pressed ? 'bg-card-border' : 'bg-hoja'}`}
						>
							<Text className='font-sans-bold text-[14px] text-bosque'>
								{showPassword
									? s.common.hidePasswordShort
									: s.common.showPasswordShort}
							</Text>
						</View>
					)}
				</Pressable>
			)}
		/>
	)
}
