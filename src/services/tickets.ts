import type {
	CreateOrderBody,
	CreateOrderResponse,
	MyTicketsResponse,
	Order,
	Ticket,
	TicketType,
	TicketTypesResponse,
} from '@/types/tickets'

import { api, isNetworkError } from './api'
import { getLastUserId, readUserData, writeUserData } from './packStore'

export const ticketsKeys = {
	types: '/tickets/types',
	mine: '/tickets',
	orders: '/tickets/orders',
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
