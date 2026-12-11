import { getToken, removeToken } from './token'

// Event channel for an expired session: api() reports a 401 here and
// AuthProvider clears the phone's data and opens the login.
type Listener = () => void

const listeners = new Set<Listener>()

// The token already reported, so the requests that fail together with it
// end the session only once.
let expiredToken: string | null = null

// `token` is the one the failed request sent: an old request answered after
// a new login must not end the new session.
export async function expireSession(token: string) {
	if (token === expiredToken) return

	expiredToken = token

	if ((await getToken()) !== token) return

	await removeToken()
	listeners.forEach((listener) => listener())
}

export function subscribeSessionExpired(listener: Listener) {
	listeners.add(listener)

	return () => {
		listeners.delete(listener)
	}
}
