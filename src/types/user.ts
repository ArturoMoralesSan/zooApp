export type Level = {
	id: number
	name: string
	min_points?: number
	max_points?: number
	description?: string | null
}

export type UserProfile = {
	avatar?: string | null
	phone?: string | null
	birth_date?: string | null
	city?: string | null
	country?: string | null
	// Where to mail the printed diploma; both optional.
	address?: string | null
	postal_code?: string | null
}

export type UserGamification = {
	points?: number
	current_level?: Level | null
	next_level?: Level | null
	progress?: number
	points_to_next_level?: number
}

// Accounts created before consents existed have null dates and versions and
// both consents false.
export type UserConsents = {
	age_confirmed_at: string | null
	marketing_consent: boolean
	marketing_consent_at: string | null
	statistics_consent: boolean
	statistics_consent_at: string | null
	privacy_version: string | null
	terms_version: string | null
	legal_accepted_at: string | null
}

export type ConsentKey = 'marketing_consent' | 'statistics_consent'

export type User = {
	id: number
	name: string
	email: string
	points: number
	level_id: number | null
	level?: Level | null
	qr_token?: string | null
	profile?: UserProfile | null
	gamification?: UserGamification | null
	// Sent with the profile (GET and PUT /profile).
	consents?: UserConsents
	// false: created with Google, no password yet (deleting it asks for none).
	// Missing on older servers: treat as having one.
	has_password?: boolean
}

export type ProfileResponse = {
	success: boolean
	user: User
}

export type UpdateProfileResponse = {
	success: boolean
	message: string
	user: User
}

export type AvatarResponse = {
	success: boolean
	message: string
	avatar: string
	user: User
}

export type UpdateProfileBody = {
	name: string
	email: string
	phone: string | null
	birth_date: string | null
	city: string | null
	country: string | null
	// Left out = the stored value is kept.
	address?: string | null
	postal_code?: string | null
	marketing_consent?: boolean
	statistics_consent?: boolean
}
