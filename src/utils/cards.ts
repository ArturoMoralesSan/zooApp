import type { Strings } from '@/i18n'
import type { Attempts, Rarity } from '@/types/cards'
import { formatEventDate, formatEventTime } from '@/utils/format'

export function rarityLabel(s: Strings, rarity: Rarity): string {
	return s.cards.rarity[rarity] ?? rarity
}

// "Rara · Mamíferos", or just the rarity when the card has no category.
export function cardSubtitle(
	s: Strings,
	rarity: Rarity,
	category: string | null,
): string {
	return [rarityLabel(s, rarity), category].filter(Boolean).join(' · ')
}

// A lock that already ended counts as available: the server has reset the
// attempts even if a cached list still shows it.
export function isLocked(attempts: Attempts, now = new Date()): boolean {
	return attempts.locked_until !== null && new Date(attempts.locked_until) > now
}

// "5 de noviembre, 12:30 p.m." in the device's time zone.
export function formatUnlockTime(s: Strings, lockedUntil: string): string {
	return s.cards.unlockTime(
		formatEventDate(s, lockedUntil),
		formatEventTime(s, lockedUntil),
	)
}

// Unlocked cards first, each group in the server's order: a short preview
// must show what the visitor has, not the first cards of the catalog.
export function ownedFirst<T extends { encountered: boolean }>(
	cards: T[],
): T[] {
	return [
		...cards.filter((card) => card.encountered),
		...cards.filter((card) => !card.encountered),
	]
}
