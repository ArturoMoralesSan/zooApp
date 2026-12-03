import { expect, test } from '@jest/globals'

import { es } from '@/i18n/es'
import type { ExploreEvent } from '@/types/explore'
import {
	eventDateText,
	eventTimeText,
	eventTypes,
	filterEvents,
	happensWithin,
	hasEventFilters,
	NO_EVENT_FILTERS,
} from '@/utils/events'

// Local times, so the checks don't depend on the machine's timezone.
const NOW = new Date(2026, 11, 3, 12, 0)

function at(day: number, hour = 10, month = 11): string {
	return new Date(2026, month, day, hour, 0).toISOString()
}

function makeEvent(
	id: number,
	name: string,
	overrides: Partial<ExploreEvent> = {},
): ExploreEvent {
	return {
		id,
		name,
		slug: name.toLowerCase(),
		description: null,
		type: null,
		start_at: at(10),
		end_at: null,
		image: null,
		capacity: null,
		is_featured: false,
		zone: null,
		...overrides,
	}
}

const EVENTS = [
	makeEvent(1, 'Alimentación de jirafas', {
		type: 'Alimentación',
		start_at: at(3, 15),
		is_featured: true,
	}),
	makeEvent(2, 'Taller de reciclaje', {
		type: 'taller',
		start_at: at(8),
		zone: { id: 1, name: 'Sabana' },
	}),
	makeEvent(3, 'Noche de búhos', { type: 'Taller', start_at: at(20) }),
	makeEvent(4, 'Plática', { start_at: at(5, 10, 0) }),
]

function names(events: ExploreEvent[]): string[] {
	return events.map((event) => event.name)
}

test('types come once each, ignoring case, with the default for none', () => {
	expect(eventTypes(es, EVENTS)).toEqual([
		'Alimentación',
		'Educativo',
		'taller',
	])
})

test('search ignores case and accents and also looks at type and zone', () => {
	const search = (text: string) =>
		names(filterEvents(es, EVENTS, { ...NO_EVENT_FILTERS, search: text }, NOW))

	expect(search('JIRAFAS')).toEqual(['Alimentación de jirafas'])
	expect(search('buhos')).toEqual(['Noche de búhos'])
	expect(search('sabana')).toEqual(['Taller de reciclaje'])
	expect(search('taller')).toEqual(['Taller de reciclaje', 'Noche de búhos'])
})

test('type matches the badge label, so events without one are Educativo', () => {
	const byType = (type: string) =>
		names(filterEvents(es, EVENTS, { ...NO_EVENT_FILTERS, type }, NOW))

	expect(byType('Taller')).toEqual(['Taller de reciclaje', 'Noche de búhos'])
	expect(byType('Educativo')).toEqual(['Plática'])
})

test('date periods and featured only', () => {
	const by = (filters: Partial<typeof NO_EVENT_FILTERS>) =>
		names(filterEvents(es, EVENTS, { ...NO_EVENT_FILTERS, ...filters }, NOW))

	expect(by({ when: 'today' })).toEqual(['Alimentación de jirafas'])
	expect(by({ when: 'week' })).toEqual([
		'Alimentación de jirafas',
		'Taller de reciclaje',
	])
	expect(by({ when: 'month' })).toEqual([
		'Alimentación de jirafas',
		'Taller de reciclaje',
		'Noche de búhos',
	])
	expect(by({ featuredOnly: true })).toEqual(['Alimentación de jirafas'])
})

test('an event that started earlier and is still on counts as today', () => {
	const ongoing = makeEvent(5, 'Exposición', {
		start_at: at(1),
		end_at: at(15),
	})

	expect(happensWithin(ongoing, 'today', NOW)).toBe(true)
})

test('knows when any filter is on', () => {
	expect(hasEventFilters(NO_EVENT_FILTERS)).toBe(false)
	expect(hasEventFilters({ ...NO_EVENT_FILTERS, search: '  ' })).toBe(false)
	expect(hasEventFilters({ ...NO_EVENT_FILTERS, when: 'today' })).toBe(true)
})

test('date and time texts cover one day and several days', () => {
	const sameDay = makeEvent(6, 'Uno', {
		start_at: at(10, 17),
		end_at: at(10, 19),
	})
	const severalDays = makeEvent(7, 'Dos', {
		start_at: at(10, 17),
		end_at: at(12, 19),
	})

	expect(eventDateText(es, sameDay)).toBe('10 de diciembre')
	expect(eventTimeText(es, sameDay)).toMatch(/^5:00.* – 7:00/)
	expect(eventDateText(es, severalDays)).toBe(
		'10 de diciembre – 12 de diciembre',
	)
	expect(eventTimeText(es, severalDays)).toMatch(/^Desde las 5:00/)
})
