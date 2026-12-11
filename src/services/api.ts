import { getLanguage, getStrings } from '@/i18n'

import { expireSession } from './session-expiry'
import { getToken } from './token'

const ENV_URL: string | undefined = process.env.EXPO_PUBLIC_API_URL

if (!ENV_URL) throw new Error('EXPO_PUBLIC_API_URL no está definida')

// Sin la barra final: "https://host/" daría "//api/…" y Laravel responde 404.
const API_URL = `${ENV_URL.replace(/\/+$/, '')}/api`

export type ApiErrors = Record<string, string[]>

// An error response from the server. `data` is the envelope's `data`, when
// the endpoint sends one with the error (e.g. the locked duel's attempts).
export class ApiError extends Error {
	status: number
	data: unknown

	constructor(message: string, status: number, data?: unknown) {
		super(message)
		this.name = 'ApiError'
		this.status = status
		this.data = data
	}
}

export class ApiValidationError extends ApiError {
	errors: ApiErrors

	constructor(message: string, errors: ApiErrors, status: number) {
		super(message, status)
		this.name = 'ApiValidationError'
		this.errors = errors
	}
}

// fetch() rejects with a TypeError when the request never reaches the
// server (no network, DNS, timeout); request() rethrows it as NetworkError.
export class NetworkError extends Error {
	constructor() {
		super(getStrings().common.offlineTitle)
		this.name = 'NetworkError'
	}
}

// Tells a failed connection apart from an error the server answered with.
// Only NetworkError: any other TypeError is a bug, not a lost connection.
export function isNetworkError(error: unknown) {
	return error instanceof NetworkError
}

// Sends a request with the JSON headers and the session token, and returns
// the raw response. Most callers want api(); this is for the ones that read
// headers or statuses without a body (ETag / 304).
export async function request(
	endpoint: string,
	options: RequestInit = {},
): Promise<Response> {
	const headers = new Headers({
		Accept: 'application/json',
		'Content-Type': 'application/json',
		// The server's content is Spanish only for now; this lets it answer in
		// the app's language once it supports it.
		'Accept-Language': getLanguage(),
	})

	new Headers(options.headers).forEach((value, key) => headers.set(key, value))

	// Callers that pass their own Authorization keep it.
	const token = headers.has('Authorization') ? null : await getToken()

	if (token) {
		headers.set('Authorization', `Bearer ${token}`)
	}

	let response: Response

	try {
		response = await fetch(`${API_URL}${endpoint}`, {
			...options,
			headers,
		})
	} catch {
		throw new NetworkError()
	}

	// The server no longer accepts the stored token (expired or revoked).
	// Logout ends the session itself, so its 401 doesn't count.
	if (response.status === 401 && token && endpoint !== '/logout') {
		await expireSession(token)
	}

	return response
}

export async function api<T>(
	endpoint: string,
	options: RequestInit = {},
): Promise<T> {
	return readResponse<T>(await request(endpoint, options))
}

// Parses a JSON response, throwing ApiError/ApiValidationError when it failed.
// A success with no body (204) resolves to undefined.
export async function readResponse<T>(response: Response): Promise<T> {
	const text = await response.text()

	if (response.ok && text.trim() === '') return undefined as T

	let data: T

	try {
		data = JSON.parse(text)
	} catch {
		// An HTML error page (a proxy, a crashed server) or a truncated body:
		// a server error that keeps its status.
		throw new ApiError(
			getStrings().common.apiBadResponse(response.status),
			response.status,
		)
	}

	if (!response.ok) {
		const errorData = data as {
			message?: string
			errors?: ApiErrors
			data?: unknown
		}

		if (response.status === 422 && errorData.errors) {
			throw new ApiValidationError(
				errorData.message || getStrings().common.apiInvalidData,
				errorData.errors,
				response.status,
			)
		}

		if (errorData.errors) {
			const firstError = Object.values(errorData.errors)[0]?.[0]

			if (firstError) {
				throw new ApiError(firstError, response.status, errorData.data)
			}
		}

		throw new ApiError(
			errorData.message || getStrings().common.apiError(response.status),
			response.status,
			errorData.data,
		)
	}

	return data
}

export { API_URL }
