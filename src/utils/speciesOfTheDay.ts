const DAY_MS = 24 * 60 * 60 * 1000

// Days since the epoch for the device's local date, so the pick changes at
// local midnight rather than UTC's.
function localDayNumber(now: Date): number {
	return Math.floor(
		Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS,
	)
}

// One item per day, the same all day. Sorted by id first: the server sorts
// by name, so a species added mid-day would otherwise shift the pick.
export function speciesOfTheDay<T extends { id: number }>(
	list: T[],
	now = new Date(),
): T | undefined {
	if (list.length === 0) return undefined

	const sorted = [...list].sort((a, b) => a.id - b.id)

	return sorted[localDayNumber(now) % sorted.length]
}
