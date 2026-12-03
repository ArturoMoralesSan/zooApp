import type { Strings } from '@/i18n/es'

export const events: Strings['events'] = {
	search: 'Search events',
	searchPlaceholder: 'Name, type or area',
	typeFilters: 'Event type',
	whenFilters: 'Date',
	allTypes: 'All',
	when: {
		all: 'Any date',
		today: 'Today',
		week: 'Next 7 days',
		month: 'This month',
	},
	featuredOnly: 'Featured',
	count: (count) => (count === 1 ? '1 event' : `${count} events`),
	clearFilters: 'Clear filters',
	noResultsTitle: 'No events match',
	noResultsMessage: 'Try another name, type or date.',
	range: (from, to) => `${from} – ${to}`,
	from: (time) => `From ${time}`,
	// Detail
	loadingOne: 'Loading event…',
	oneError: "We couldn't load the event",
	loadFailed: "Couldn't load the event.",
	featured: 'Featured',
	about: 'About the event',
	details: 'Event details',
	date: 'Date',
	time: 'Time',
	zone: 'Area',
	capacity: 'Capacity',
	capacityValue: (count) => (count === 1 ? '1 person' : `${count} people`),
}
