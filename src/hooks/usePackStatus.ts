import { useSyncExternalStore } from 'react'

import {
	getPackStatus,
	subscribePack,
	type PackStatus,
} from '@/services/packSync'

// Live state of the offline pack (counts, sizes, per-file progress).
export function usePackStatus() {
	return useSyncExternalStore(subscribePack, getPackStatus)
}

// One value of it: the component re-renders only when that value changes,
// not on every progress tick of a download. Return a primitive.
export function usePackValue<T extends string | number | boolean | null>(
	select: (status: PackStatus) => T,
) {
	return useSyncExternalStore(subscribePack, () => select(getPackStatus()))
}
