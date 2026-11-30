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
}

export type RegisterFormErrors = {
	name?: string
	email?: string
	password?: string
	password_confirmation?: string
	age_confirmed?: string
}
