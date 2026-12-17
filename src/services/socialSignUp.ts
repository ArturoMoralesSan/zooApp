import type { SocialProvider } from '@/types/auth'

// A social sign-in that still needs the sign-up declarations. It lives only in
// memory: the code and its secret are a credential, they last 10 minutes,
// and the consents screen is the very next step.
type PendingSignUp = {
	provider: SocialProvider
	code: string
	verifier: string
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
