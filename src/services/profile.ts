import { getLanguage, getStrings } from '@/i18n'
import type {
	AvatarResponse,
	ProfileResponse,
	UpdateProfileBody,
	UpdateProfileResponse,
	User,
} from '@/types/user'

import { API_URL, api, NetworkError } from './api'
import { expireSession } from './session-expiry'
import { getToken } from './token'

export const profileKeys = {
	detail: '/profile',
	avatar: '/profile/avatar',
}

export async function getProfile(): Promise<User> {
	const response = await api<ProfileResponse>(profileKeys.detail)

	return response.user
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
