import { getLanguage, getStrings } from '@/i18n'
import type {
	AvatarResponse,
	ProfileResponse,
	UpdateProfileBody,
	UpdateProfileResponse,
	User,
} from '@/types/user'

import { API_URL, api, isNetworkError, NetworkError } from './api'
import { getLastUserId, readUserData, writeUserData } from './packStore'
import { expireSession } from './session-expiry'
import { getToken } from './token'

export const profileKeys = {
	detail: '/profile',
	avatar: '/profile/avatar',
}

const PROFILE_FILE = 'profile.json'

// Saved on the phone, so the personal QR (qr_token) still opens offline.
export async function getProfile(): Promise<User> {
	let response: ProfileResponse

	try {
		response = await api<ProfileResponse>(profileKeys.detail)
	} catch (error) {
		const stored = isNetworkError(error) ? await readStoredProfile() : null

		if (stored) return stored

		throw error
	}

	// Under its own id: right after login the pack may not know the user yet.
	if (response.user)
		writeUserData(response.user.id, PROFILE_FILE, response.user)

	return response.user
}

async function readStoredProfile() {
	const userId = await getLastUserId()

	return userId === null ? null : readUserData<User>(userId, PROFILE_FILE)
}

export async function updateProfile(
	body: UpdateProfileBody,
): Promise<UpdateProfileResponse> {
	return api<UpdateProfileResponse>(profileKeys.detail, {
		method: 'PUT',
		body: JSON.stringify(body),
	})
}

// Multipart upload: api() always sends JSON, so this one calls fetch itself
// and keeps its own error messages.
export async function updateAvatar(file: Blob): Promise<AvatarResponse> {
	const token = await getToken()

	const formData = new FormData()
	formData.append('avatar', file)

	let response: Response

	try {
		response = await fetch(`${API_URL}${profileKeys.avatar}`, {
			method: 'POST',
			headers: {
				Accept: 'application/json',
				'Accept-Language': getLanguage(),
				...(token ? { Authorization: `Bearer ${token}` } : {}),
			},
			body: formData,
		})
	} catch {
		// Never reached the server, as in request().
		throw new NetworkError()
	}

	const responseText = await response.text()

	let data:
		| AvatarResponse
		| {
				message?: string
				errors?: Record<string, string[]>
		  }

	try {
		data = JSON.parse(responseText)
	} catch {
		throw new Error(getStrings().profile.invalidResponse(response.status))
	}

	if (!response.ok) {
		const errorData = data as {
			message?: string
			errors?: Record<string, string[]>
		}

		if (response.status === 401) {
			if (token) await expireSession(token)

			throw new Error(getStrings().profile.sessionExpired)
		}

		if (errorData.errors) {
			const firstError = Object.values(errorData.errors)[0]?.[0]
			if (firstError) throw new Error(firstError)
		}

		throw new Error(
			errorData.message || getStrings().profile.avatarFailed(response.status),
		)
	}

	return data as AvatarResponse
}
