import { Image } from 'react-native'

import colors from '@/theme/colors'
import type {
	DuelAnswer,
	DuelStart,
	DuelSubmitResponse,
	OwnedCard,
} from '@/types/cards'
import type { PointsAward } from '@/types/points'

// Every flag here is dev only: a release build ignores them, so a stray value
// in an env file can never reach the store.

// Debug duel (EXPO_PUBLIC_ZOODECK_QUIZ_DEBUG=1): a fake quiz, without QR or
// AR, that ends in the real 3D view with a fake card. Graded here, never
// sent to the API.
export const ZOODECK_QUIZ_DEBUG =
	__DEV__ && process.env.EXPO_PUBLIC_ZOODECK_QUIZ_DEBUG === '1'

// EXPO_PUBLIC_ZOODECK_VISIT_CHECKS=0 lets duels be tested away from the zoo:
// the app stops asking for location for duels and visit reasons (location,
// outside the zoo, no ticket) no longer disable anything. The server still
// decides with its own APP_ZOODECK_ENFORCE_VALIDATIONS flag.
export const ZOODECK_VISIT_CHECKS =
	!__DEV__ || process.env.EXPO_PUBLIC_ZOODECK_VISIT_CHECKS !== '0'

// Dev only (EXPO_PUBLIC_ZOODECK_FORCE_360=1): the 360° view replaces AR on
// a phone that supports it, to test the fallback.
export const ZOODECK_FORCE_360 =
	__DEV__ && process.env.EXPO_PUBLIC_ZOODECK_FORCE_360 === '1'

// Dev only (EXPO_PUBLIC_ZOODECK_NOAR_SUPPORT=1): the app behaves as on a phone
// without ARCore (360° view, no AR selfie), without asking ARCore.
// EXPO_PUBLIC_ZOODECK_FORCE_360 wins over it.
export const ZOODECK_NO_AR =
	__DEV__ && process.env.EXPO_PUBLIC_ZOODECK_NOAR_SUPPORT === '1'

// Dev only (EXPO_PUBLIC_ZOODECK_NO_GYRO=1): the 360° view behaves as on a
// phone without a gyroscope (fixed camera). It doesn't turn AR off.
export const ZOODECK_NO_GYRO =
	__DEV__ && process.env.EXPO_PUBLIC_ZOODECK_NO_GYRO === '1'

// Stands in for the scanned QR; the duel session uses it to spot the debug
// duel.
export const DEBUG_DUEL_CODE = 'zoodeck-debug'

// Debug assets. A release bundle folds `__DEV__` to false before Metro
// collects dependencies, so these requires vanish and the files never ship.
// They must stay requires inside this ternary: a top-level import would
// always be bundled.
const DEBUG_MODEL: number | null = __DEV__
	? // eslint-disable-next-line @typescript-eslint/no-require-imports -- must be a require so release builds drop it
		require('@/assets/models/debug/hipo.glb')
	: null
const DEBUG_IMAGE: number | null = __DEV__
	? require('@/assets/models/debug/hipo-card.webp')
	: null

// Bundled assets served by Metro, as URLs like the API's.
const assetUrl = (asset: number | null) =>
	asset === null ? '' : Image.resolveAssetSource(asset).uri

export const DEBUG_CARD: OwnedCard = {
	id: -1,
	encountered: true,
	name: 'Animal de prueba',
	rarity: 'rara',
	category_name: 'Depuración',
	thumbnail_image: assetUrl(DEBUG_IMAGE),
	card_image_url: assetUrl(DEBUG_IMAGE),
	stats: { astucia: 50, rapidez: 50, fuerza: 50 },
	model_url: assetUrl(DEBUG_MODEL),
}

const MAX_ATTEMPTS = 3

// Correct option per question, so any outcome can be tested on purpose.
const CORRECT: Record<number, number> = { 1: 11, 2: 22 }

export function createDebugDuel(attemptsLeft = MAX_ATTEMPTS): DuelStart {
	return {
		attempt_id: -1,
		attempts: { max: MAX_ATTEMPTS, left: attemptsLeft, locked_until: null },
		card: {
			name: DEBUG_CARD.name,
			rarity: DEBUG_CARD.rarity,
			category_name: DEBUG_CARD.category_name,
			thumbnail_image: DEBUG_CARD.thumbnail_image,
			stats: DEBUG_CARD.stats,
			model_url: DEBUG_CARD.model_url,
		},
		questions: [
			{
				id: 1,
				question: 'Pregunta de prueba 1: elige la opción correcta.',
				answers: [
					{ id: 10, answer: 'Incorrecta' },
					{ id: 11, answer: 'Correcta' },
					{ id: 12, answer: 'Incorrecta' },
				],
			},
			{
				id: 2,
				question: 'Pregunta de prueba 2: elige la opción correcta.',
				answers: [
					{ id: 21, answer: 'Incorrecta' },
					{ id: 22, answer: 'Correcta' },
				],
			},
		],
	}
}

// Fake capture points, one case per debug win in turn, so every A-22 state
// can be checked: points, level up, disabled rule (0) and an older server.
const DEBUG_POINTS: (PointsAward | null)[] = [
	{
		awarded: 50,
		total: 320,
		level: { id: 1, name: 'Bronce' },
		level_up: false,
	},
	{ awarded: 100, total: 500, level: { id: 2, name: 'Plata' }, level_up: true },
	{ awarded: 0, total: 500, level: { id: 2, name: 'Plata' }, level_up: false },
	null,
	// Points seasons: fewer points than usual, in the server's Bosque tones…
	{
		awarded: 30,
		total: 530,
		level: { id: 2, name: 'Plata' },
		level_up: false,
		season: {
			title: 'Temporada difícil',
			message: 'Las capturas dan menos puntos.',
			base_points: 50,
			icon: 'snowflake',
			color: {
				accent: colors.bosque,
				on_accent: colors.blanco,
				soft: colors.niebla,
				text: colors.bosque,
			},
		},
	},
	// …and a card the season turns off, with the default icon and colors.
	{
		awarded: 0,
		total: 530,
		level: { id: 2, name: 'Plata' },
		level_up: false,
		season: {
			title: 'Fin de semana especial',
			message: null,
			base_points: 25,
			icon: 'unknown-key',
			color: null,
		},
	},
]
let debugWins = 0

// Same rules as the server: won only if every answer is right; otherwise
// one attempt is used, and the last one locks with the review.
export function gradeDebugDuel(
	duel: DuelStart,
	answers: DuelAnswer[],
): DuelSubmitResponse {
	const results = answers.map((answer) => ({
		question_id: answer.question_id,
		is_correct: CORRECT[answer.question_id] === answer.answer_id,
	}))
	const right = results.filter((item) => item.is_correct).length

	if (right === results.length) {
		return {
			success: true,
			message: '¡Ganaste el duelo de prueba!',
			data: {
				outcome: 'won',
				results,
				attempts: null,
				review: null,
				card: DEBUG_CARD,
				points: DEBUG_POINTS[debugWins++ % DEBUG_POINTS.length],
			},
		}
	}

	const left = duel.attempts.left - 1
	const locked = left <= 0

	return {
		success: true,
		message: `Acertaste ${right} de ${results.length}.${locked ? ' Ya no te quedan intentos.' : ''}`,
		data: {
			outcome: locked ? 'locked' : 'retry',
			results,
			attempts: {
				max: duel.attempts.max,
				left: Math.max(0, left),
				locked_until: locked
					? new Date(Date.now() + 10 * 60 * 1000).toISOString()
					: null,
			},
			review: locked
				? duel.questions.map((question) => ({
						question_id: question.id,
						correct_answer_id: CORRECT[question.id],
					}))
				: null,
			card: null,
		},
	}
}
