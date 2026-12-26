import type { Strings } from '@/i18n'
export type TeamMember = {
	name: string
	roles: (keyof Strings['about']['roles'])[]
}

// Shown in this order in About, which hides the Equipo section if it's empty.
export const TEAM: TeamMember[] = [
	{ name: 'Zabdiel Uriel Hernández Soto', roles: ['lead', 'design'] },
	{
		name: 'Ramón Arturo Morales Sánchez',
		roles: ['techLead', 'architecture', 'server'],
	},
	{
		name: 'Angel René Cárdenas Fernández',
		roles: ['app', 'ar', 'modelling'],
	},
	{
		name: 'Kimberly Sujey Reyes Sandoval',
		roles: ['modelling', 'content', 'testing'],
	},
]
