import type { Strings } from '@/i18n'
import type { ExploreEvent } from '@/types/explore'
import { formatEventDate, formatEventTime } from '@/utils/format'

export type EventWhen = 'all' | 'today' | 'week' | 'month'

export type EventFilters = {
	search: string
	// A label from eventTypes(), or null for every type.
	type: string | null
	when: EventWhen
	featuredOnly: boolean
}

export const NO_EVENT_FILTERS: EventFilters = {
	search: '',
	type: null,
	when: 'all',
	featuredOnly: false,
}

// Lowercase without accents, so "acuario" finds "Acuário" and "jaguar" "JAGUAR".
function normalize(value: string): string {
	return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

// The badge's text: the zoo writes the type freely, and an event without one
// shows the default type, so filtering by it must match the same label.
export function eventTypeLabel(s: Strings, event: ExploreEvent): string {
	return event.type?.trim() || s.explore.defaultEventType
}

// Each type once (ignoring case and accents), alphabetically.
export function eventTypes(s: Strings, events: ExploreEvent[]): string[] {
	const byKey = new Map<string, string>()

	for (const event of events) {
		const label = eventTypeLabel(s, event)
		const key = normalize(label)

		if (!byKey.has(key)) byKey.set(key, label)
	}

	return [...byKey.values()].sort((a, b) => a.localeCompare(b, s.locale))
}

function startOfDay(date: Date): Date {
	const day = new Date(date)
	day.setHours(0, 0, 0, 0)

	return day
}

function endOfDay(date: Date): Date {
	const day = new Date(date)
	day.setHours(23, 59, 59, 999)

	return day
}

// Like the server: an event without an end lasts until its start day ends.
function eventRange(event: ExploreEvent): [Date, Date] {
	const start = new Date(event.start_at)
	const end = event.end_at ? new Date(event.end_at) : endOfDay(start)

	return [start, end]
}

function whenRange(when: Exclude<EventWhen, 'all'>, now: Date): [Date, Date] {
	if (when === 'today') return [startOfDay(now), endOfDay(now)]

	if (when === 'week') {
		const end = endOfDay(now)
		end.setDate(end.getDate() + 6)

		return [now, end]
	}

	return [now, endOfDay(new Date(now.getFullYear(), now.getMonth() + 1, 0))]
}

// Whether the event happens at some point inside the chosen period.
export function happensWithin(
	event: ExploreEvent,
	when: EventWhen,
	now: Date = new Date(),
): boolean {
	if (when === 'all') return true

	const [start, end] = eventRange(event)
	const [from, to] = whenRange(when, now)

	return start <= to && end >= from
}

export function filterEvents(
	s: Strings,
	events: ExploreEvent[],
	filters: EventFilters,
	now: Date = new Date(),
): ExploreEvent[] {
	const search = normalize(filters.search)
	const type = filters.type ? normalize(filters.type) : null

	return events.filter((event) => {
		if (filters.featuredOnly && !event.is_featured) return false

		if (type && normalize(eventTypeLabel(s, event)) !== type) return false

		if (!happensWithin(event, filters.when, now)) return false

		if (!search) return true

		return [event.name, event.description, event.type, event.zone?.name].some(
			(value) => value && normalize(value).includes(search),
		)
	})
}

export function hasEventFilters(filters: EventFilters): boolean {
	return (
		filters.search.trim() !== '' ||
		filters.type !== null ||
		filters.when !== 'all' ||
		filters.featuredOnly
	)
}

function sameDay(a: Date, b: Date): boolean {
	return (
		a.getFullYear() === b.getFullYear() &&
		a.getMonth() === b.getMonth() &&
		a.getDate() === b.getDate()
	)
}

// "10 de diciembre", or "10 de diciembre – 12 de diciembre" over several days.
export function eventDateText(s: Strings, event: ExploreEvent): string {
	const start = formatEventDate(s, event.start_at)

	if (!event.end_at) return start

	if (sameDay(new Date(event.start_at), new Date(event.end_at))) return start

	return s.events.range(start, formatEventDate(s, event.end_at))
}

// "5:00 p.m.", or "5:00 p.m. – 7:00 p.m." when it ends the same day.
export function eventTimeText(s: Strings, event: ExploreEvent): string {
	const start = formatEventTime(s, event.start_at)

	if (!event.end_at) return start

	if (!sameDay(new Date(event.start_at), new Date(event.end_at))) {
		return s.events.from(start)
	}

	return s.events.range(start, formatEventTime(s, event.end_at))
}
