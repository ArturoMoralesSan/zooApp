import type { PointsAward } from '@/types/points'

export type TicketType = {
	id: number
	name: string
	price: number | string
	description?: string | null
}

export type Order = {
	id: number
	user_id?: number
	folio?: string | null
	status?: string | null
	subtotal?: number | string | null
	discount?: number | string | null
	total: number | string | null
	paid_at?: string | null
	created_at?: string | null
	tickets?: Ticket[]
	// Only in the purchase response, once per order; missing on older servers.
	points?: PointsAward | null
}

export type Ticket = {
	id: number
	ticket_type_id?: number
	qr_token?: string | null
	status?: string | null
	used_at?: string | null
	ticket_type?: {
		id: number
		name: string
		price?: number | string
	}
	order?: Partial<Order>
}

// Tickets grouped by order on the "my tickets" screen.
export type Purchase = {
	orderId: number
	folio: string
	status: string
	total: number
	createdAt: string | null
	tickets: Ticket[]
}

export type TicketTypesResponse = TicketType[] | { data?: TicketType[] }

export type MyTicketsResponse = Ticket[] | { data?: Ticket[] }

export type CreateOrderBody = {
	items: {
		ticket_type_id: number
		quantity: number
	}[]
}

export type CreateOrderResponse = {
	success?: boolean
	message?: string
	data?: Order
}

// GET /tickets/scanner: whether this account may use tickets at the gates.
export type TicketScannerAccess = {
	can_validate: boolean
}

// A ticket as the gate sees it, with the sale it came from.
export type ScannedTicket = {
	id: number
	status: string
	type: { id: number; name: string | null }
	folio: string | null
	paid_at: string | null
	used_at: string | null
	validated_by: string | null
	// null: sold at the box office without an app account.
	customer: string | null
	sale: {
		total: number
		used: number
		types: { name: string | null; count: number }[]
	}
}

export type ScanRefusal =
	'not_found' | 'already_used' | 'not_paid' | 'not_active'

export type ScanOutcome =
	// Checked only: nothing was marked yet.
	| { kind: 'valid'; ticket: ScannedTicket }
	| { kind: 'redeemed'; ticket: ScannedTicket }
	| { kind: 'refused'; reason: ScanRefusal; ticket: ScannedTicket | null }

export type MyTicketsTab = 'active' | 'history'

export type TicketSummaryItem = {
	ticket_type_id: number
	quantity: number
	ticket: TicketType
	subtotal: number
}
