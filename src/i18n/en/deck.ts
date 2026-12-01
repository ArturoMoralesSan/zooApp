import type { Strings } from '@/i18n/es'

export const deck: Strings['deck'] = {
	title: 'My Deck',
	subtitle: "The cards you've won in your duels.",
	ownedTab: (count) => `Owned · ${count}`,
	allTab: (count) => `All · ${count}`,
	search: 'Search cards',
	loadingCards: 'Loading your cards…',
	cardsError: "We couldn't load your cards",
	noResultsTitle: 'No cards found',
	noResultsMessage: 'Try another name.',
	emptyTitle: "You don't have any cards yet",
	emptyMessage:
		"Scan an enclosure's QR and win the duel to get your first card.",
	undiscovered: 'Undiscovered card',
	undiscoveredShort: 'Undiscovered',
	carouselItem: (name, position, total) =>
		`${name}, card ${position} of ${total}`,
	stats: {
		astucia: 'Cunning',
		rapidez: 'Speed',
		fuerza: 'Strength',
	},
	openMap: 'Open interactive map',
	viewModel: 'View 3D model',
	viewCard: 'View card',
	loadingCard: 'Loading your card…',
	cardError: "We couldn't load your card",
	notFoundTitle: "We couldn't find this card",
	notFoundMessage: 'Win its duel to see it in your deck.',
	modelHint: 'Drag to turn · tap to animate',
	cardHint: 'Drag to turn the card',
	modelGesture: 'Drag to turn it, tap to animate it',
	selfieUnavailableHint: "Not available: your phone doesn't support AR.",
	tapModelTitle: 'Tap the model',
	tapModelMessage: (name) =>
		`Tap ${name ?? 'the animal'} to see it move, and tap it again to pause it.`,
	selfieUnavailableTitle: 'Selfie not available',
	selfieUnavailableMessage:
		"The selfie uses augmented reality (AR) and your phone doesn't support it. You can see the animal in the 360° view.",
	retry: 'Try again',
	swipeHint: (index, total) =>
		`Swipe to see your other cards · ${index} of ${total}`,
	loadFailed: (name) => `We couldn't load ${name}.`,
	photoSavedTitle: 'Photo saved',
	photoSavedMessage: "You'll find it in your phone's gallery.",
	saveFailed: "Couldn't save it",
	allowSaving:
		"Allow ZooApp to save photos in your phone's settings and try again.",
	tryAgainSoon: 'Try again in a moment.',
	shareFailed: "Couldn't share it",
	shareFailedMessage:
		'Try again, or save it to your gallery and share it from there.',
	shareTitle: 'Share your photo',
	photoLabel: 'Your photo with the zoo frame',
	share: 'Share',
	shareApps: 'Instagram, WhatsApp or any app on your phone.',
	saved: 'Saved to your gallery',
	save: 'Save to gallery',
}
