import type { Strings } from '@/i18n'
export type TeamMember = {
	name: string
	role: keyof Strings['about']['roles']
}

// Placeholder team for the About draft, until the real names are given.
export const TEAM: TeamMember[] = [
	{ name: 'Nombre Apellido', role: 'app' },
	{ name: 'Nombre Apellido', role: 'server' },
	{ name: 'Nombre Apellido', role: 'design' },
	{ name: 'Nombre Apellido', role: 'ar' },
]
