import type { SocialProvider } from '@/types/auth'

// A social sign-in that still needs the sign-up declarations. It lives only in
// memory: the id_token is a credential, it lasts an hour, and the consents
// screen is the very next step.
type PendingSignUp = {
	provider: SocialProvider
	idToken: string
}

let pending: PendingSignUp | null = null

export function setPendingSignUp(value: PendingSignUp) {
	pending = value
}

export function getPendingSignUp(): PendingSignUp | null {
	return pending
}

export function clearPendingSignUp() {
	pending = null
}
