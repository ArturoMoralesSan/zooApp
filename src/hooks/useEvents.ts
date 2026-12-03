import { exploreKeys, getEvents } from '@/services/explore'

import { useQuery } from './useQuery'

export function useEvents() {
	return useQuery(exploreKeys.events, getEvents)
}
