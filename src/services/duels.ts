import type {
	Attempts,
	DuelAnswer,
	DuelStart,
	DuelStartResponse,
	DuelSubmitResponse,
	OwnedCard,
} from '@/types/cards'
import type { VisitReason } from '@/types/map'

import { api, ApiError } from './api'
import { getDuelCoordinates } from './location'

// What scanning a QR leads to. Only network errors and unexpected statuses
// are thrown; the expected refusals come back as a result to show.
export type DuelStartResult =
	| { kind: 'started'; duel: DuelStart }
	| { kind: 'owned'; message: string; card: OwnedCard }
	| { kind: 'locked'; message: string; attempts: Attempts }
	| { kind: 'unavailable'; message: string }
	// The visit checks: no location, outside the zoo or no ticket for today.
	| { kind: 'visit'; message: string; reason: VisitReason }

const VISIT_REASONS: VisitReason[] = [
	'location_required',
	'outside_zoo',
	'no_ticket',
]

// The visit refusal of a duel request (422 location_required, 403 outside
// the zoo or no ticket), if that's what the error is.
function visitReason(error: unknown): VisitReason | null {
	if (!(error instanceof ApiError)) return null

	const reason = (error.data as { reason?: unknown } | undefined)?.reason

	return VISIT_REASONS.find((item) => item === reason) ?? null
}

export async function startDuel(
	code: string,
	coordinates?: Coordinates | null,
): Promise<DuelStartResult> {
	try {
		const response = await api<DuelStartResponse>('/duels', {
			method: 'POST',
			body: JSON.stringify({ code, ...coordinates }),
		})

		return { kind: 'started', duel: response.data }
	} catch (error) {
		if (!(error instanceof ApiError)) throw error

		// Before the 422 branch below: location_required is a 422 too.
		const reason = visitReason(error)

		if (reason) {
			return { kind: 'visit', message: error.message, reason }
		}

		const data = error.data as
			{ card?: OwnedCard; attempts?: Attempts } | undefined

		if (error.status === 409 && data?.card) {
			return { kind: 'owned', message: error.message, card: data.card }
		}

		if (error.status === 423 && data?.attempts) {
			return { kind: 'locked', message: error.message, attempts: data.attempts }
		}

		// Unknown or disabled QR, expired QR, card without questions.
		if ([404, 410, 422].includes(error.status)) {
			return { kind: 'unavailable', message: error.message }
		}

		throw error
	}
}

// Whether a duel needs the visitor's location is the server's decision
// (APP_ZOODECK_ENFORCE_VALIDATIONS): the first try sends the location only if
// it's already allowed, and the permission is asked for only when the server
// answers location_required. That refusal uses no attempt.
export async function startDuelHere(code: string): Promise<DuelStartResult> {
	const result = await startDuel(code, await getDuelCoordinates(false))

	if (result.kind !== 'visit' || result.reason !== 'location_required') {
		return result
	}

	const coordinates = await getDuelCoordinates(true)

	return coordinates ? startDuel(code, coordinates) : result
}

// Same rule as startDuelHere.
export async function submitDuelHere(
	attemptId: number,
	answers: DuelAnswer[],
): Promise<DuelSubmitResponse> {
	try {
		return await submitDuel(attemptId, answers, await getDuelCoordinates(false))
	} catch (error) {
		if (visitReason(error) !== 'location_required') throw error

		const coordinates = await getDuelCoordinates(true)

		if (!coordinates) throw error

		return submitDuel(attemptId, answers, coordinates)
	}
}

export type Coordinates = {
	latitude: number
	longitude: number
	// GPS accuracy in meters: the server accepts a fix this close to the zoo's
	// edge (up to its cap), so a bad reading at the fence doesn't lock anyone out.
	accuracy?: number | null
}

// 201 = won, 200 = failed; `data.outcome` says which. Grading errors
// (409 already submitted, 422 answers don't match) are thrown as ApiError.
export async function submitDuel(
	attemptId: number,
	answers: DuelAnswer[],
	coordinates?: Coordinates | null,
): Promise<DuelSubmitResponse> {
	return api<DuelSubmitResponse>(`/duels/${attemptId}/submit`, {
		method: 'POST',
		body: JSON.stringify({ answers, ...coordinates }),
	})
}
