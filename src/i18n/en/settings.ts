import type { Strings } from '@/i18n/es'

export const settings: Strings['settings'] = {
	title: 'Settings',
	subtitle: 'App preferences on this phone.',
	general: 'General',
	language: 'Language',
	languageNote:
		'Species, cards and duel questions come from the zoo and are in Spanish.',
	languages: {
		system: {
			label: 'Same as phone',
			description:
				"Uses your phone's language if it's Spanish or English. Otherwise, English.",
		},
		es: { label: 'Español', description: 'The app in Spanish.' },
		en: { label: 'English', description: 'The app in English.' },
	},
	appearance: 'Appearance',
	appearanceSoon: 'Dark theme is coming soon.',
	themes: {
		system: {
			label: 'Same as phone',
			description: 'Switches between light and dark with your phone.',
		},
		light: { label: 'Light', description: 'Always a light background.' },
		dark: {
			label: 'Dark',
			description: 'Dark background, easier on the eyes at night.',
		},
	},
	arAnd3d: 'Augmented reality and 3D',
	noArTitle: "Your phone doesn't support AR",
	noArMessage:
		"You'll see the animals in the 360° view. The graphics quality applies there too.",
	animalView: 'Animal view',
	animalViewSubtitle:
		'How the animal opens: in augmented reality or in the 360° view. Cards and duels each keep their own choice.',
	animalViewSummary: (cards: string, duels: string) =>
		`Cards: ${cards} · Duels: ${duels}`,
	animalViewShort: { ar: 'AR', '360': '360°' },
	cardsView: 'Cards',
	cardsViewNote:
		'When you open an animal from your collection. You can also change it in the view itself.',
	duelsView: 'Duels',
	duelsViewNote:
		"The 360° view doesn't need to find a surface or use the camera, so you can answer more calmly. You can also change it in the duel before the quiz starts.",
	animalViewNoAr: "360° view (this phone doesn't have AR)",
	animalViews: {
		ar: {
			label: 'Augmented reality (AR)',
			description: 'The animal appears on the camera, next to you.',
		},
		'360': {
			label: '360° view',
			description:
				"The animal appears in a virtual savanna. It doesn't need the camera or free space.",
		},
	},
	placement: 'Animal placement',
	placementUnavailable: 'Not available on this phone',
	placementDescription: 'How the animal appears when you open the AR camera.',
	placements: {
		plane: {
			label: 'On a surface',
			description:
				'You choose where to put it: tap one of the surfaces the camera marks.',
		},
		auto: {
			label: 'Automatic',
			description: 'The animal appears on the first floor the camera finds.',
		},
	},
	experimental: 'Experimental',
	recommended: 'Recommended',
	graphics: 'Graphics quality',
	graphicsLevels: {
		auto: { label: 'Automatic', description: 'Adjusts to your phone.' },
		high: {
			label: 'High',
			description: 'Real-time shadows and the full savanna in the 360° view.',
		},
		medium: {
			label: 'Medium',
			description:
				'The savanna and its shadow in the 360° view, no real-time shadow in AR: the camera opens without stuttering.',
		},
		saver: {
			label: 'Saver',
			description:
				'No real-time shadows and a plain floor: loads faster and uses less battery.',
		},
		custom: { label: 'Custom', description: 'Choose each effect below.' },
	},
	graphicsAutoPicks: (level) => `Adjusts to your phone. On this one: ${level}.`,
	storage: 'Storage',
	spaceAndDownloads: 'Space and downloads',
	inUse: (size) => `${size} in use`,
	graphicsSubtitle:
		'How the animals look in AR and in the 360° view. Lower the quality if your phone is slow or gets hot.',
	ar: 'Augmented reality',
	daylight: 'Natural light',
	daylightDescription:
		'Sunlight that gives the animal depth. When off, it looks flat.',
	floorShadow: 'Shadow on the floor',
	arShadowDescription: 'The animal casts its shadow on the real floor.',
	blob: 'Shadow under the feet',
	blobDescription:
		'A soft shadow that grounds it on the floor. Barely uses anything.',
	view360: '360° view',
	scenario: 'Savanna scenery',
	scenarioDescription:
		'Plants, rocks and sky. When off, the animal stands on a plain floor and loads faster.',
	shadow360Description: "The animal's shadow in real time.",
	shadow360NeedsScenario: 'Needs the savanna scenery.',
	graphicsNote:
		"Changes apply the next time you open the AR camera or the 360° view. The selfie doesn't change.",
	load: {
		low: { label: 'Low', hint: 'Light: ideal if your phone gets hot.' },
		medium: { label: 'Medium', hint: 'A good balance for most phones.' },
		high: { label: 'High', hint: 'Looks better, but uses more battery.' },
	},
	estimatedLoad: 'Estimated load',
	estimatedLoadLabel: (level) => `Estimated load: ${level}`,
	storageSubtitle: 'What ZooApp keeps on your phone to work offline.',
	offline: 'Offline',
	offlineSubtitle: 'Download it at home and use it at the zoo without data.',
	zooDeckPack: 'ZooDeck pack',
	zooDeckPackDescription: (size) => `${size} · your won cards`,
	onThisPhone: 'On this phone',
	tempFiles: 'Temporary files',
	tempFilesDescription: (size) => `${size} · recreated as you use the app`,
	clearTemp: 'Clear temporary files',
	notDeleted: "Your cards and downloads aren't deleted.",
	clearedTitle: 'Space freed',
	clearedMessage: 'The temporary files were deleted.',
	appUses: (size) => `ZooApp uses ${size}`,
	freeOnPhone: (size) => `${size} free on your phone`,
	spaceUsed: (size) => `Space used: ${size}`,
	categories: {
		cards: 'ZooDeck pack',
		cache: 'Temporary files',
	},
}
