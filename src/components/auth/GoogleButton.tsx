import { AuthOrDivider } from '@/components/auth/AuthOrDivider'
import { Button } from '@/components/ui/Button'
import { useStrings } from '@/hooks/useStrings'
import { useSocialProviders } from '@/hooks/useSocialProviders'

type GoogleButtonProps = {
	onPress: () => void
	loading: boolean
	className?: string
}

// "o" divider + "Continuar con Google" (Google's brand rules: white, its
// color logo). Nothing at all until the server says Google is set up.
export function GoogleButton({
	onPress,
	loading,
	className = '',
}: GoogleButtonProps) {
	const s = useStrings()
	const { google } = useSocialProviders()

	if (!google) return null

	return (
		<>
			<AuthOrDivider label={s.auth.google.or} className={className} />

			<Button
				title={s.auth.google.continue}
				variant='secondary'
				logo={require('../../../assets/images/google-g.svg')}
				onPress={onPress}
				loading={loading}
				className='mt-5'
			/>
		</>
	)
}
