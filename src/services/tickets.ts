import type {
	CreateOrderBody,
	CreateOrderResponse,
	MyTicketsResponse,
	Order,
	ScannedTicket,
	ScanOutcome,
	ScanRefusal,
	Ticket,
	TicketScannerAccess,
	TicketType,
	TicketTypesResponse,
} from '@/types/tickets'

import { api, ApiError, isNetworkError } from './api'
import { getLastUserId, readUserData, writeUserData } from './packStore'

export const ticketsKeys = {
	types: '/tickets/types',
	mine: '/tickets',
	orders: '/tickets/orders',
	scanner: '/tickets/scanner',
}

export async function getTicketTypes(): Promise<TicketType[]> {
	const response = await api<TicketTypesResponse>(ticketsKeys.types)

	if (Array.isArray(response)) return response

	return Array.isArray(response?.data) ? response.data : []
}

const TICKETS_FILE = 'tickets.json'

// Saved on the phone, so the tickets and their QR codes show offline at the
// gate. Kept under the last signed-in user (see packStore).
export async function getMyTickets(): Promise<Ticket[]> {
	const userId = await getLastUserId()
	let response: MyTicketsResponse

	try {
		response = await api<MyTicketsResponse>(ticketsKeys.mine)
	} catch (error) {
		const stored =
			isNetworkError(error) && userId !== null
				? await readUserData<Ticket[]>(userId, TICKETS_FILE)
				: null

		if (stored) return stored

		throw error
	}

	const data = Array.isArray(response) ? response : response.data
	const tickets = Array.isArray(data) ? data : []

	if (userId !== null) writeUserData(userId, TICKETS_FILE, tickets)

	return tickets
}

// Anything but an explicit `true` hides the scanner.
export async function getTicketScannerAccess(): Promise<TicketScannerAccess> {
	const response = await api<{ data?: Partial<TicketScannerAccess> }>(
		ticketsKeys.scanner,
	)

	return { can_validate: response?.data?.can_validate === true }
}

const REFUSALS: ScanRefusal[] = [
	'not_found',
	'already_used',
	'not_paid',
	'not_active',
]

// Marks a ticket as used, or only checks it with `preview`. The refusals come
// back as a result; anything else is thrown.
export async function scanTicket(
	code: string,
	preview: boolean,
): Promise<ScanOutcome> {
	try {
		const response = await api<{ data: { ticket: ScannedTicket } }>(
			'/tickets/scan',
			{
				method: 'POST',
				body: JSON.stringify({ qr_token: code, preview }),
			},
		)

		return {
			kind: preview ? 'valid' : 'redeemed',
			ticket: response.data.ticket,
		}
	} catch (error) {
		if (!(error instanceof ApiError)) throw error

		const data = error.data as
			{ reason?: unknown; ticket?: ScannedTicket | null } | undefined
		const reason = REFUSALS.find((item) => item === data?.reason)

		if (!reason) throw error

		return { kind: 'refused', reason, ticket: data?.ticket ?? null }
	}
}

// The order comes back either wrapped in `data` or bare.
export async function createOrder(body: CreateOrderBody): Promise<Order> {
	const response = await api<CreateOrderResponse | Order>(ticketsKeys.orders, {
		method: 'POST',
		body: JSON.stringify(body),
	})

	return 'data' in response && response.data
		? response.data
		: (response as Order)
}
