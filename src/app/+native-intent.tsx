import { SOCIAL_AUTH_RETURN_URL } from '@/services/socialWebSignIn'

// The browser sign-in comes back through zooapp://social-auth, which the auth
// session in services/socialWebSignIn reads. Android also hands that link to
// expo-router, which would open it as an unknown screen: ignore it here.
export function redirectSystemPath({
	path,
}: {
	path: string
	initial: boolean
}) {
	return path.startsWith(SOCIAL_AUTH_RETURN_URL) ||
		path.startsWith('/social-auth')
		? ''
		: path
}
