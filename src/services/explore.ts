import { getStrings } from '@/i18n'
import type {
	EventsResponse,
	ExploreEvent,
	ExploreResponse,
} from '@/types/explore'

import { api } from './api'

export const exploreKeys = {
	home: '/explore',
	events: '/events',
}

export async function getExplore(): Promise<{
	featured_events: ExploreEvent[]
}> {
	const response = await api<ExploreResponse>(exploreKeys.home)

	if (!response.success) {
		throw new Error(getStrings().explore.loadFailed)
	}

	return { featured_events: response.data.featured_events ?? [] }
}

// Every active event that hasn't ended yet, soonest first.
export async function getEvents(): Promise<ExploreEvent[]> {
	const response = await api<EventsResponse>(exploreKeys.events)

	if (!response.success) {
		throw new Error(getStrings().explore.eventsLoadFailed)
	}

	return response.data.events ?? []
}
