import type { Strings } from '@/i18n/es'

export const cards: Strings['cards'] = {
	rarity: {
		comun: 'Common',
		rara: 'Rare',
		epica: 'Epic',
		edicion_especial: 'Special',
	},
	unlockTime: (date, time) => `${date}, ${time}`,
}
