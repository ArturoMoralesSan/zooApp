// Controllable Google Sign-In: the native module can't load in Jest. signIn
// resolves with the id_token set by __setGoogleResult, or the cancelled
// response; __setGoogleError makes it reject like the native side does.
type SignInResult =
	| { type: 'success'; data: { idToken: string | null } }
	| { type: 'cancelled'; data: null }

let result: SignInResult = { type: 'cancelled', data: null }
let error: (Error & { code?: string }) | null = null

export const statusCodes = {
	SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED',
	IN_PROGRESS: 'IN_PROGRESS',
	PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
	SIGN_IN_REQUIRED: 'SIGN_IN_REQUIRED',
	NULL_PRESENTER: 'NULL_PRESENTER',
} as const

export const GoogleSignin = {
	configure: () => undefined,
	hasPlayServices: async () => true,
	signIn: async (): Promise<SignInResult> => {
		if (error) throw error
		return result
	},
	signOut: async () => null,
}

export const isCancelledResponse = (response: SignInResult) =>
	response.type === 'cancelled'

export const isErrorWithCode = (value: unknown): value is { code: string } =>
	value instanceof Error && 'code' in value

export function __setGoogleResult(idToken: string | null) {
	result =
		idToken === null
			? { type: 'cancelled', data: null }
			: { type: 'success', data: { idToken } }
	error = null
}

export function __setGoogleError(code: string) {
	error = Object.assign(new Error(code), { code })
}

export function __reset() {
	result = { type: 'cancelled', data: null }
	error = null
}
