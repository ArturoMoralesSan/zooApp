import type { Strings } from '@/i18n/es'

export const points: Strings['points'] = {
	noPoints: 'No points',
	pts: (points) => `${points} pts`,
	subjects: {
		card: 'card',
		purchase: 'purchase',
		donation: 'donation',
	},
	seasonNoPoints: (subject, base) =>
		`This season, this ${subject} gives no points. It usually gives ${base}.`,
	seasonChanged: (subject, awarded, base) =>
		`This ${subject} gives ${awarded} points instead of ${base}.`,
	youEarned: (points) => `You earned ${points} points.`,
	totalSentence: (points) => `Total: ${points} points.`,
	levelUpSentence: (level) => `You reached level ${level}.`,
	toNextSentence: (points, level) => `${points} more points to reach ${level}.`,
	levelUp: (level) => `You reached level ${level}!`,
	earned: 'Points earned',
	pointsWord: 'points',
	total: (points) => `Total: ${points} points`,
	levelSuffix: (level) => ` · Level ${level}`,
	progressToNext: 'Progress to the next level',
	toNext: { before: '', middle: ' more points to reach ', after: '' },
	season: 'Points season',
	seasonLabel: (title) => `Points season: ${title}`,
	seeChanges: 'See changes',
	closeSeasonNotice: 'Close season notice',
	noticeClosedTitle: 'Notice closed',
	noticeClosedMessage:
		"You can see the season's changes in MiZoo, under your level.",
	up: 'Up',
	down: 'Down',
	changeLabel: (label, now, base) => `${label}: ${now}, usually ${base}`,
	seasonSubtitle: 'How points change while it lasts.',
	loadingSeason: 'Loading the season…',
	seasonError: "We couldn't load the season",
	noSeasonTitle: 'No active season',
	noSeasonMessage: 'For now every action gives its usual points.',
	upCount: (count) => `${count} up`,
	downCount: (count) => `${count} down`,
	cardRarity: (rarity) => `${rarity} card`,
	cards: 'Cards',
	cardsSubtitle: (summary) => `When you capture a card · ${summary}`,
	otherActions: 'Other actions',
	seasonFootnote:
		'Anything not listed here gives its usual points. We confirm the points you earn when you complete each action.',
	seasonNoChanges:
		"This season doesn't change the points: every action gives its usual points.",
}
