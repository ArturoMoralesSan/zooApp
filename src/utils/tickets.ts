import type { Strings } from '@/i18n'
import type { BadgeTone } from '@/components/ui/Badge'
import type { Purchase, Ticket } from '@/types/tickets'

export const getTicketStatus = (s: Strings, ticket?: Ticket) => {
	if (!ticket) {
		return s.tickets.status.none
	}

	const status = String(ticket.status ?? '').toLowerCase()

	switch (status) {
		case 'active':
		case 'activo':
			return s.tickets.status.active
		case 'used':
		case 'usado':
			return s.tickets.status.used
		case 'expired':
		case 'expirado':
			return s.tickets.status.expired
		case 'cancelled':
		case 'canceled':
		case 'cancelado':
			return s.tickets.status.cancelled
		default:
			return ticket.status ?? s.tickets.status.none
	}
}

export const getTicketSummary = (s: Strings, purchase: Purchase) => {
	const quantities = new Map<string, number>()

	for (const ticket of purchase.tickets) {
		const name = ticket.ticket_type?.name ?? s.tickets.defaultType

		quantities.set(name, (quantities.get(name) ?? 0) + 1)
	}

	return Array.from(quantities.entries())
		.map(([name, quantity]) => `${quantity} ${name}`)
		.join(' · ')
}

export const getActiveCount = (purchase: Purchase) => {
	return purchase.tickets.filter((ticket) => {
		const status = String(ticket.status ?? '').toLowerCase()

		return status === 'active' || status === 'activo'
	}).length
}

export const getTicketStatusTone = (ticket?: Ticket): BadgeTone => {
	switch (String(ticket?.status ?? '').toLowerCase()) {
		case 'active':
		case 'activo':
			return 'success'
		case 'cancelled':
		case 'canceled':
		case 'cancelado':
			return 'error'
		case 'used':
		case 'usado':
		case 'expired':
		case 'expirado':
			return 'neutral'
		default:
			return 'pending'
	}
}
