import { exploreKeys, getEvent, getEvents } from '@/services/explore'

import { useQuery } from './useQuery'

export function useEvents() {
	return useQuery(exploreKeys.events, getEvents)
}

export function useEventDetail(id: string | number | undefined) {
	return useQuery(id ? exploreKeys.event(id) : null, () =>
		getEvent(id as string | number),
	)
}
