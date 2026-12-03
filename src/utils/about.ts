import type { Strings } from '@/i18n'
export type TeamMember = {
	name: string
	role: keyof Strings['about']['roles']
}

// Empty until the real names are given: About hides the Equipo section while
// it is. To show it, add one entry per person:
// { name: 'Nombre Apellido', role: 'app' },
export const TEAM: TeamMember[] = []
