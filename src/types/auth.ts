export type RegisterData = {
	name: string
	email: string
	password: string
	password_confirmation: string
	// The visitor declares being 13+ (or having a guardian's authorization).
	// Required by the terms; the app doesn't let registration go without it.
	age_confirmed: true
	// Optional uses of their data in the privacy notice. Both default to false.
	marketing_consent: boolean
	statistics_consent: boolean
	// Optional: where to mail the printed diploma (5-digit postal code).
	address?: string | null
	postal_code?: string | null
}

export type SocialProvider = 'google'

// POST /auth/{provider}: the provider's id_token. Signs in, links the account
// with the same verified email, or creates a visitor.
export type SocialLoginData = {
	id_token: string
}

// The retry after `age_confirmation_required`: a new account needs the same
// declarations as /register. Sent with the same id_token (it lasts an hour).
export type SocialSignUpData = SocialLoginData & {
	age_confirmed: true
	marketing_consent: boolean
	statistics_consent: boolean
	address?: string | null
	postal_code?: string | null
}

export type RegisterFormErrors = {
	name?: string
	email?: string
	password?: string
	password_confirmation?: string
	age_confirmed?: string
	address?: string
	postal_code?: string
}
