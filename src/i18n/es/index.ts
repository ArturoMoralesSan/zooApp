import { auth } from './auth'
import { about } from './about'
import { ar } from './ar'
import { cards } from './cards'
import { common } from './common'
import { points } from './points'
import { profile } from './profile'
import { settings } from './settings'
import { deck } from './deck'
import { donations } from './donations'
import { duel } from './duel'
import { events } from './events'
import { explore } from './explore'
import { map } from './map'
import { mizoo } from './mizoo'
import { pack } from './pack'
import { species } from './species'
import { tickets } from './tickets'

// The Spanish texts, the reference for every other language: Strings is
// their shape, so a key missing in another language fails the typecheck.
export const es = {
	// Dates, numbers and money.
	locale: 'es-MX',
	common,
	auth,
	tickets,
	donations,
	points,
	cards,
	duel,
	ar,
	deck,
	pack,
	explore,
	events,
	mizoo,
	species,
	map,
	settings,
	about,
	profile,
}

export type Strings = typeof es
