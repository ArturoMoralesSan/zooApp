import * as SecureStore from 'expo-secure-store'

import type {
	AnimalView,
	AnimalViewScope,
	LanguagePreference,
	ArPlacement,
	GraphicsEffects,
	GraphicsQuality,
} from '@/types/settings'
import { GRAPHICS_PRESETS } from '@/utils/settings'

// App preferences, remembered per device. SecureStore is the only key-value
// store the app ships with (see hints.ts).
const LANGUAGE_KEY = 'zooapp_pref_language'
const AR_PLACEMENT_KEY = 'zooapp_pref_ar_placement'
// Cards keep the key from before duels had their own.
const ANIMAL_VIEW_KEYS: Record<AnimalViewScope, string> = {
	cards: 'zooapp_pref_animal_view',
	duel: 'zooapp_pref_duel_view',
}
// Cards show off AR; a duel is a quiz answered on foot, where 360° needs no
// surface and keeps the camera off.
export const ANIMAL_VIEW_DEFAULTS: Record<AnimalViewScope, AnimalView> = {
	cards: 'ar',
	duel: '360',
}
const GRAPHICS_KEY = 'zooapp_pref_graphics'
// The switches of "Personalizada", kept even while another level is on.
const GRAPHICS_CUSTOM_KEY = 'zooapp_pref_graphics_custom'

const LANGUAGES: readonly LanguagePreference[] = ['system', 'es', 'en']
const AR_PLACEMENTS: readonly ArPlacement[] = ['plane', 'auto']
const ANIMAL_VIEWS: readonly AnimalView[] = ['ar', '360']
const GRAPHICS_LEVELS: readonly GraphicsQuality[] = [
	'auto',
	'high',
	'medium',
	'saver',
	'custom',
]

// "Idioma". Unset, unknown or unreadable: 'system'.
export async function getLanguagePreference(): Promise<LanguagePreference> {
	try {
		const value = await SecureStore.getItemAsync(LANGUAGE_KEY)

		return LANGUAGES.find((item) => item === value) ?? 'system'
	} catch {
		return 'system'
	}
}

export async function setLanguagePreference(
	value: LanguagePreference,
): Promise<void> {
	try {
		await SecureStore.setItemAsync(LANGUAGE_KEY, value)
	} catch {
		// Not critical: the app follows the phone until it's chosen again.
	}
}

// How AR places the animal. Unset, unknown or unreadable: 'plane' ('auto'
// is experimental).
export async function getArPlacement(): Promise<ArPlacement> {
	try {
		const value = await SecureStore.getItemAsync(AR_PLACEMENT_KEY)

		return AR_PLACEMENTS.find((item) => item === value) ?? 'plane'
	} catch {
		return 'plane'
	}
}

export async function setArPlacement(value: ArPlacement): Promise<void> {
	try {
		await SecureStore.setItemAsync(AR_PLACEMENT_KEY, value)
	} catch {
		// Not critical: AR uses the default until it's chosen again.
	}
}

// AR or the 360° view, the last one the user switched to, per scope (a
// card's viewer or a duel). Unset, unknown or unreadable: the scope's
// default.
export async function getAnimalView(
	scope: AnimalViewScope,
): Promise<AnimalView> {
	const fallback = ANIMAL_VIEW_DEFAULTS[scope]

	try {
		const value = await SecureStore.getItemAsync(ANIMAL_VIEW_KEYS[scope])

		return ANIMAL_VIEWS.find((item) => item === value) ?? fallback
	} catch {
		return fallback
	}
}

export async function setAnimalView(
	scope: AnimalViewScope,
	value: AnimalView,
): Promise<void> {
	try {
		await SecureStore.setItemAsync(ANIMAL_VIEW_KEYS[scope], value)
	} catch {
		// Not critical: the animal opens in the default until it's chosen again.
	}
}

// "Calidad gráfica". Unset, unknown or unreadable: 'auto'.
export async function getGraphicsQuality(): Promise<GraphicsQuality> {
	try {
		const value = await SecureStore.getItemAsync(GRAPHICS_KEY)

		return GRAPHICS_LEVELS.find((item) => item === value) ?? 'auto'
	} catch {
		return 'auto'
	}
}

export async function setGraphicsQuality(
	value: GraphicsQuality,
): Promise<void> {
	try {
		await SecureStore.setItemAsync(GRAPHICS_KEY, value)
	} catch {
		// Not critical: the views use 'auto' until it's chosen again.
	}
}

// The user's own mix. Each effect missing or unreadable takes Alta's value.
export async function getGraphicsCustom(): Promise<GraphicsEffects> {
	const custom = { ...GRAPHICS_PRESETS.high }

	try {
		const value = await SecureStore.getItemAsync(GRAPHICS_CUSTOM_KEY)
		const saved: unknown = value ? JSON.parse(value) : null

		if (saved && typeof saved === 'object') {
			for (const key of Object.keys(custom) as (keyof GraphicsEffects)[]) {
				const flag = (saved as Record<string, unknown>)[key]

				if (typeof flag === 'boolean') custom[key] = flag
			}
		}
	} catch {
		// Alta's switches.
	}

	return custom
}

export async function setGraphicsCustom(value: GraphicsEffects): Promise<void> {
	try {
		await SecureStore.setItemAsync(GRAPHICS_CUSTOM_KEY, JSON.stringify(value))
	} catch {
		// Not critical, as above.
	}
}
