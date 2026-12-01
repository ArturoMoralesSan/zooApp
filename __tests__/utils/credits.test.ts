import { describe, expect, test } from '@jest/globals'

import { es as s } from '@/i18n/es'
import type { CreditsSection } from '@/types/credits'
import {
	creditLabel,
	groupByLicense,
	groupCredits,
	licenseSummary,
} from '@/utils/credits'

import { CREDITS } from '../../test-utils/credits'

const [jaguar, , jaguarSpecies] = CREDITS.data

const owner = (section: CreditsSection) =>
	section.type === 'card' ? section.card.name : section.species.common_name

describe('groupCredits', () => {
	test('groups a card by asset and puts "Incluye" with its asset', () => {
		const groups = groupCredits(jaguar.credits)

		expect(groups.map((group) => group.asset)).toEqual([
			'artwork',
			'thumbnail',
			'model',
		])
		expect(groups[1].credits.map((credit) => credit.role)).toEqual([
			'origin',
			'component',
		])
		expect(groups[0].image).toBeNull()
	})

	test('groups a species by photo, labelled by its type', () => {
		const groups = groupCredits(jaguarSpecies.credits)

		expect(groups.map((group) => group.label)).toEqual([
			'Imagen principal',
			'Galería',
		])
		expect(groups[1].image?.url).toBe('http://cdn.test/species/4/foto-1.webp')
	})
})

describe('groupByLicense', () => {
	test('joins one licence sent under two names, most used first', () => {
		const groups = groupByLicense(CREDITS.data, owner)

		expect(groups[0].license).toMatchObject({
			short_name: 'CC BY 4.0',
			name: 'Creative Commons Atribución 4.0',
		})
		// Cards and species share the licence.
		expect(groups[0].uses.map((use) => use.owner)).toEqual([
			'Jaguar',
			'Hipopótamo',
			'Jaguar',
		])
		expect(creditLabel(groups[0].uses[2].credit)).toBe('Imagen principal')
		// 9 credits, 6 licences once CC BY 4.0 is merged ("Propia" twice).
		expect(groups).toHaveLength(6)
	})
})

test('licenseSummary tells CC BY-SA from CC BY', () => {
	const [byShare, by] = ['CC BY-SA 4.0', 'CC BY 4.0'].map((short_name) =>
		licenseSummary(s, { short_name, name: short_name, url: null }),
	)

	expect(byShare).toMatch(/misma licencia/)
	expect(by).not.toMatch(/misma licencia/)
})
