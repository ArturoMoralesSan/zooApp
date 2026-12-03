import { Text } from 'react-native'

type InlineLinkProps = {
	label: string
	onPress: () => void
}

// TextLink's look for a link inside a sentence: nest it in a parent Text so
// it wraps with the surrounding words.
export function InlineLink({ label, onPress }: InlineLinkProps) {
	return (
		<Text
			onPress={onPress}
			accessibilityRole='link'
			className='font-sans-bold text-esmeralda underline'
		>
			{label}
		</Text>
	)
}
