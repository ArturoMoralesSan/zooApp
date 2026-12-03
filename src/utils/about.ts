import type { Strings } from '@/i18n'
export type TeamMember = {
	name: string
	roles: (keyof Strings['about']['roles'])[]
}

// Empty until the real names are given: About hides the Equipo section while
// it is. To show it, add one entry per person:
// { name: 'Nombre Apellido', roles: ['app', 'server'] },
export const TEAM: TeamMember[] = []
