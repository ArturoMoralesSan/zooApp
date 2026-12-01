import {
	BalanceScaleIcon,
	DashboardSpeed01Icon,
	Globe02Icon,
	LanguageSquareIcon,
	Leaf01Icon,
	MagicWand01Icon,
	Moon02Icon,
	Rotate360Icon,
	SmartPhone01Icon,
	SlidersHorizontalIcon,
	SparklesIcon,
	Sun03Icon,
	Touch01Icon,
	VrGlassesIcon,
} from '@hugeicons/core-free-icons'

import type { Strings } from '@/i18n'
import type {
	AnimalView,
	ArPlacement,
	GraphicsEffects,
	GraphicsQuality,
	LanguagePreference,
	SettingOption,
	ThemeMode,
} from '@/types/settings'

// Option lists take the current Strings, so their texts follow the language.
export function languageOptions(
	s: Strings,
): SettingOption<LanguagePreference>[] {
	return [
		{ value: 'system', icon: SmartPhone01Icon, ...s.settings.languages.system },
		{ value: 'es', icon: LanguageSquareIcon, ...s.settings.languages.es },
		{ value: 'en', icon: Globe02Icon, ...s.settings.languages.en },
	]
}

export function themeOptions(s: Strings): SettingOption<ThemeMode>[] {
	return [
		{ value: 'system', icon: SmartPhone01Icon, ...s.settings.themes.system },
		{ value: 'light', icon: Sun03Icon, ...s.settings.themes.light },
		{ value: 'dark', icon: Moon02Icon, ...s.settings.themes.dark },
	]
}

// Plane first: it's the default. Auto is still experimental.
export function arPlacementOptions(s: Strings): SettingOption<ArPlacement>[] {
	return [
		{ value: 'plane', icon: Touch01Icon, ...s.settings.placements.plane },
		{
			value: 'auto',
			icon: MagicWand01Icon,
			badge: s.settings.experimental,
			...s.settings.placements.auto,
		},
	]
}

export function animalViewOptions(s: Strings): SettingOption<AnimalView>[] {
	return [
		{ value: 'ar', icon: VrGlassesIcon, ...s.settings.animalViews.ar },
		{ value: '360', icon: Rotate360Icon, ...s.settings.animalViews['360'] },
	]
}

export function graphicsOptions(s: Strings): SettingOption<GraphicsQuality>[] {
	const levels = s.settings.graphicsLevels

	return [
		{ value: 'auto', icon: DashboardSpeed01Icon, ...levels.auto },
		{ value: 'high', icon: SparklesIcon, ...levels.high },
		{ value: 'medium', icon: BalanceScaleIcon, ...levels.medium },
		{ value: 'saver', icon: Leaf01Icon, ...levels.saver },
		{ value: 'custom', icon: SlidersHorizontalIcon, ...levels.custom },
	]
}

type GraphicsLevel = 'high' | 'medium' | 'saver'

// Media drops only the AR live shadow: the phone freezes while it starts on
// 4 GB phones. The 360° one starts without a freeze, so it stays.
export const GRAPHICS_PRESETS: Record<GraphicsLevel, GraphicsEffects> = {
	high: {
		arDaylight: true,
		arLiveShadow: true,
		arBlob: true,
		view360Scenario: true,
		view360LiveShadow: true,
	},
	medium: {
		arDaylight: true,
		arLiveShadow: false,
		arBlob: true,
		view360Scenario: true,
		view360LiveShadow: true,
	},
	saver: {
		arDaylight: true,
		arLiveShadow: false,
		arBlob: true,
		view360Scenario: false,
		view360LiveShadow: false,
	},
}

// Weight of each effect, from a moto g 5G (2024): the savanna costs about
// 80 MB of graphics memory; the live shadows no measurable fps (AR stays
// at 30, the 360° view at 60), but the AR one freezes 4 GB phones while it
// starts, so it weighs next to the savanna; the light and the blob next to
// nothing.
const EFFECT_COST: Record<keyof GraphicsEffects, number> = {
	arDaylight: 0.5,
	arLiveShadow: 4,
	arBlob: 0.5,
	view360Scenario: 5,
	view360LiveShadow: 1,
}
const TOTAL_COST = Object.values(EFFECT_COST).reduce((sum, n) => sum + n, 0)

export type GraphicsLoad = { share: number; level: 'low' | 'medium' | 'high' }

// How much the chosen effects ask of the phone, 0–1, and its level.
export function graphicsLoad(effects: GraphicsEffects): GraphicsLoad {
	const used = (Object.keys(EFFECT_COST) as (keyof GraphicsEffects)[])
		.filter((key) => effects[key])
		.reduce((sum, key) => sum + EFFECT_COST[key], 0)
	const share = used / TOTAL_COST

	return {
		share,
		level: share < 0.35 ? 'low' : share < 0.7 ? 'medium' : 'high',
	}
}

const GB = 1024 ** 3
// 'auto' goes by the memory the system reports, which is less than the box
// says (it keeps some): a phone sold with 4 GB reports about 3.4, one sold
// with 6 about 5.5. Under 3 GB, or when the system doesn't say, Ahorro;
// 4 GB phones get Media; 6 GB and up, Alta. expo-device's year class isn't
// used: on Android it's guessed from an old RAM/CPU table, and a 2024 moto
// g with 4 GB reads as 2015.
const AUTO_MEDIUM_MEMORY = 3 * GB
const AUTO_HIGH_MEMORY = 5 * GB

export function autoGraphicsLevel(device: DeviceClass): GraphicsLevel {
	const { totalMemory } = device

	if (totalMemory === null || totalMemory < AUTO_MEDIUM_MEMORY) return 'saver'

	return totalMemory < AUTO_HIGH_MEMORY ? 'medium' : 'high'
}

export function optionLabel<T extends string>(
	options: SettingOption<T>[],
	value: T,
): string {
	const option = options.find((item) => item.value === value)

	if (!option) return ''

	// The badge goes along, so the row also says "Experimental".
	return option.badge ? `${option.label} · ${option.badge}` : option.label
}

export type DeviceClass = {
	totalMemory: number | null
}

// The effects a level turns on; 'custom' uses the user's own mix. The 360°
// live shadow needs the savanna: the plain ground is unlit and takes no
// shadow (an arShadowReceiver quad doesn't work outside AR).
export function resolveGraphics(
	quality: GraphicsQuality,
	custom: GraphicsEffects,
	device: DeviceClass,
): GraphicsEffects {
	if (quality === 'custom') {
		return {
			...custom,
			view360LiveShadow: custom.view360Scenario && custom.view360LiveShadow,
		}
	}

	return GRAPHICS_PRESETS[
		quality === 'auto' ? autoGraphicsLevel(device) : quality
	]
}
