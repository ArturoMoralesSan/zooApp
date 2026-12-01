import type { Strings } from '@/i18n'
import type { RegisterFormErrors } from '@/types/auth'

export function validateRegisterForm(
	s: Strings,
	{
		name,
		email,
		password,
		passwordConfirmation,
		ageConfirmed,
	}: {
		name: string
		email: string
		password: string
		passwordConfirmation: string
		ageConfirmed: boolean
	},
): RegisterFormErrors {
	const localErrors: RegisterFormErrors = {}

	if (!name.trim()) {
		localErrors.name = s.auth.nameRequired
	}

	if (!email.trim()) {
		localErrors.email = s.auth.emailRequired
	}

	if (!password) {
		localErrors.password = s.auth.passwordRequired
	} else if (password.length < 8) {
		localErrors.password = s.auth.passwordTooShort
	}

	if (!passwordConfirmation) {
		localErrors.password_confirmation = s.auth.confirmationRequired
	} else if (password !== passwordConfirmation) {
		localErrors.password_confirmation = s.auth.passwordsDontMatch
	}

	if (!ageConfirmed) {
		localErrors.age_confirmed = s.auth.ageRequired
	}

	return localErrors
}
