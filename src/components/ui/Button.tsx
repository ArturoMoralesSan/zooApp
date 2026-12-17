import { FocusRing, useFocusRing } from '@/components/ui/FocusRing'
import { Icon } from '@/components/ui/Icon'
import colors from '@/theme/colors'
import type { IconSvgElement } from '@hugeicons/react-native'
import { Image } from 'expo-image'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'

// danger: only for an action that can't be undone (Eliminar cuenta).
type ButtonVariant = 'primary' | 'secondary' | 'danger'

type ButtonProps = {
	title: string
	onPress: () => void
	variant?: ButtonVariant
	// md is the 52px App control; sm (40px) is for inline actions inside cards.
	size?: 'md' | 'sm'
	disabled?: boolean
	loading?: boolean
	icon?: IconSvgElement
	// trailing for arrows ("Cómo llegar"), leading for objects ("Ver códigos QR").
	iconPosition?: 'leading' | 'trailing'
	// A brand logo shown before the title in its own colors (Google's "G"),
	// where a Hugeicons icon would be painted over.
	logo?: number
	fullWidth?: boolean
	// Spacing around the button (margins), never its look.
	className?: string
	accessibilityLabel?: string
}

const variants = {
	primary: {
		base: 'border-b-[3px] border-b-bosque bg-esmeralda active:bg-bosque',
		focused: 'border-2 border-b-[3px] border-bosque bg-esmeralda',
		disabled: 'border-b-[3px] border-b-card-border bg-niebla',
		text: 'text-blanco',
		disabledText: 'text-apagado',
		icon: colors.blanco,
		disabledIcon: colors.apagado,
	},
	secondary: {
		base: 'border-2 border-esmeralda bg-blanco active:bg-hoja',
		focused: 'border-2 border-bosque bg-blanco',
		disabled: 'border-2 border-apagado bg-niebla',
		text: 'text-bosque',
		disabledText: 'text-apagado',
		icon: colors.bosque,
		disabledIcon: colors.apagado,
	},
	// The palette's Error is the "Eliminar" color; Tinta over it darkens the
	// bottom border the way Bosque does on the primary.
	danger: {
		base: 'border-b-[3px] border-b-tinta/40 bg-error active:opacity-90',
		focused: 'border-2 border-b-[3px] border-bosque bg-error',
		disabled: 'border-b-[3px] border-b-card-border bg-niebla',
		text: 'text-blanco',
		disabledText: 'text-apagado',
		icon: colors.blanco,
		disabledIcon: colors.apagado,
	},
}

export function Button({
	title,
	onPress,
	variant = 'primary',
	size = 'md',
	disabled = false,
	loading = false,
	icon,
	iconPosition = 'trailing',
	logo,
	fullWidth = true,
	className = '',
	accessibilityLabel,
}: ButtonProps) {
	const { focused, focusProps } = useFocusRing()
	const style = variants[variant]
	const inactive = disabled || loading

	const stateClassName = disabled
		? style.disabled
		: focused
			? style.focused
			: style.base

	return (
		<View className={`${fullWidth ? 'w-full' : 'self-start'} ${className}`}>
			<Pressable
				onPress={onPress}
				disabled={inactive}
				accessibilityRole='button'
				accessibilityLabel={accessibilityLabel ?? title}
				accessibilityState={{ disabled: inactive, busy: loading }}
				{...focusProps}
				className={`flex-row items-center justify-center gap-2 rounded-xl px-5 ${size === 'md' ? 'h-[52px]' : 'h-10'} ${stateClassName}`}
			>
				{loading ? (
					<ActivityIndicator size='small' color={style.icon} />
				) : (
					<>
						{logo !== undefined && (
							<Image
								source={logo}
								style={{ width: 20, height: 20 }}
								contentFit='contain'
								accessible={false}
							/>
						)}

						{icon && iconPosition === 'leading' && (
							<Icon
								icon={icon}
								size={20}
								color={disabled ? style.disabledIcon : style.icon}
								strong
							/>
						)}

						<Text
							className={`${size === 'md' ? 'text-button' : 'font-display text-[15px]'} ${disabled ? style.disabledText : style.text}`}
							numberOfLines={1}
						>
							{title}
						</Text>

						{icon && iconPosition === 'trailing' && (
							<Icon
								icon={icon}
								size={20}
								color={disabled ? style.disabledIcon : style.icon}
								strong
							/>
						)}
					</>
				)}
			</Pressable>

			<FocusRing visible={focused} />
		</View>
	)
}
