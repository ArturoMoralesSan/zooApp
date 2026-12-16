import { Notice, type NoticeTone } from '@/components/ui/Notice'
import { useStrings } from '@/hooks/useStrings'
import type { IconSvgElement } from '@hugeicons/react-native'
import { useEffect, type ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export type ToastType = NoticeTone

type ToastProps = {
	visible: boolean
	// Always title plus text; the title defaults per type.
	title?: string
	message: string
	type?: ToastType
	// Replaces the type's default icon, e.g. a hint with a touch icon.
	icon?: IconSvgElement
	onHide: () => void
	// Defaults to a reading time based on the text length.
	duration?: number
	// An action under the text (e.g. a TextLink), as in Notice.
	children?: ReactNode
}

// ~100ms per character (an unhurried reading pace) on top of 5s to notice
// the toast, kept between 10 and 20 seconds. Tapping closes it earlier.
function readingTime(text: string) {
	return Math.min(20000, Math.max(10000, 5000 + text.length * 100))
}

// Floating Notice below the status bar that hides itself after `duration`
// (long enough to read the whole message) or when tapped.
export default function Toast({
	visible,
	title,
	message,
	type = 'success',
	icon,
	onHide,
	duration,
	children,
}: ToastProps) {
	const insets = useSafeAreaInsets()
	const s = useStrings()
	const shownTitle = title ?? s.common.toastTitles[type]
	const timeout = duration ?? readingTime(`${shownTitle} ${message}`)

	useEffect(() => {
		if (!visible) {
			return
		}

		const timer = setTimeout(() => {
			onHide()
		}, timeout)

		return () => clearTimeout(timer)
	}, [visible, timeout, onHide])

	if (!visible) {
		return null
	}

	return (
		<View
			accessibilityRole='alert'
			accessibilityLiveRegion='polite'
			className='absolute left-5 right-5 z-[9999]'
			style={{ top: insets.top + 12 }}
		>
			<Pressable onPress={onHide} accessibilityHint={s.common.toastHint}>
				<Notice tone={type} icon={icon} title={shownTitle} message={message}>
					{children}
				</Notice>
			</Pressable>
		</View>
	)
}
