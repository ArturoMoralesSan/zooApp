import type { Strings } from '@/i18n/es'

export const about: Strings['about'] = {
	title: 'About ZooApp',
	version: (version) => `Version ${version} · `,
	zoo: 'Zoológico Sahuatoba',
	copyright: (year) => `© ${year} Zoológico Sahuatoba`,
	description:
		'Tour the zoo, meet its species and collect their cards in ZooDeck.',
	team: 'Team',
	teamSubtitle: 'The people who made ZooApp.',
	roles: {
		lead: 'Project lead',
		design: 'App design',
		techLead: 'Tech lead',
		architecture: 'Architecture',
		server: 'Server and panel',
		app: 'App development',
		ar: 'AR and 360°',
		modelling: '3D modelling',
		content: 'Cards and species',
		testing: 'Testing',
	},
	creditsAndLicenses: 'Credits and licences',
	contentCredits: 'Content credits',
	contentCreditsDescription: 'Who made the cards and the species photos',
	licenses: 'Licences',
	licensesDescription: 'Which licence each work is used under',
	legal: 'Legal',
	privacy: 'Privacy notice',
	privacyDescription: 'What data ZooApp uses and how to exercise your rights',
	terms: 'Terms and conditions',
	termsDescription: 'The rules for using the app, buying and playing',
	filters: {
		all: 'All',
		cards: 'Cards',
		species: 'Species',
	},
	loadingCredits: 'Loading credits…',
	creditsError: "We couldn't load the credits",
	noCredits: 'No credits to show yet',
	creditsSubtitle:
		"Who made the cards' images and 3D models and the species photos, and under which licence.",
	winToSee: 'Win it in a duel to see its name.',
	creditCount: (count) => (count === 1 ? '1 credit' : `${count} credits`),
	author: 'Author',
	original: 'Original work',
	license: 'Licence',
	licensesSubtitle: "The terms under which ZooApp uses other people's work.",
	content: 'Content',
	software: 'Software',
	loadingLicenses: 'Loading licences…',
	licensesError: "We couldn't load the licences",
	noLicenses: 'No licences to show yet',
	tapLicense: 'Tap a licence to see what it allows and which works use it.',
	works: (count) => (count === 1 ? '1 work' : `${count} works`),
	tapSoftwareLicense:
		'Tap a licence to see the open-source libraries that use it.',
	libraries: (count) => (count === 1 ? '1 library' : `${count} libraries`),
	readLicense: 'Read the full licence',
	worksWithLicense: (count) =>
		count === 1
			? '1 work with this licence'
			: `${count} works with this licence`,
	summaries: {
		publicDomain:
			'Public domain: anyone can use the work without asking permission or crediting its author.',
		ccBySa:
			'Can be used and modified with credit to the author. Anything made from it is shared under the same licence.',
		ccBy: 'Can be used and modified, commercially too, with credit to the author.',
		ai: "AI-generated image, used under the tool's terms.",
		own: 'Work made for ZooApp by its team or commissioned.',
		platform:
			"The source platform's licence: allows using the work in the app without having to credit the author.",
	},
}
