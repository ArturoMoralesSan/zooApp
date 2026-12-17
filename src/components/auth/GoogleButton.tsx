import { AuthOrDivider } from '@/components/auth/AuthOrDivider'
import { Button } from '@/components/ui/Button'
import { useStrings } from '@/hooks/useStrings'
import { isGoogleSignInAvailable } from '@/services/googleSignIn'

type GoogleButtonProps = {
	onPress: () => void
	loading: boolean
	className?: string
}

// "o" divider + "Continuar con Google" (Google's brand rules: white, its
// color logo). Nothing at all when the app has no Google client configured.
export function GoogleButton({
	onPress,
	loading,
	className = '',
}: GoogleButtonProps) {
	const s = useStrings()

	if (!isGoogleSignInAvailable()) return null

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
