// A condition the visitor meets: enough level, or enough donated in total.
export type DiplomaReason = 'level' | 'donation'

// GET /diploma: whether the visitor can claim the zoo's recognition diploma.
// Meeting either condition is enough; the zoo sets both in the panel.
export type DiplomaStatus = {
	// The zoo offers it. false → the option stays hidden.
	enabled: boolean
	// At least one condition met: the PDF can be downloaded.
	eligible: boolean
	reasons: DiplomaReason[]
	level: {
		// Lowest level that earns it; null → the level doesn't count.
		required: string | null
		current: string | null
		reached: boolean
	}
	donations: {
		// MXN; null → donations don't count. Only completed ones add up.
		required: number | null
		total: number
		reached: boolean
	}
	// Home delivery of the printed diploma. Missing on older servers: the
	// option stays hidden.
	shipping?: DiplomaShipping
}

export type DiplomaShipping = {
	// The profile has an address and a postal code.
	address_complete: boolean
	// Eligible, with an address and no pending or shipped request.
	can_request: boolean
	// The current request (a cancelled one shows as null).
	request: DiplomaShipmentRequest | null
}

export type DiplomaShipmentRequest = {
	id: number
	status: 'pending' | 'shipped'
	address: string
	postal_code: string
	requested_at: string
	shipped_at: string | null
	tracking_number: string | null
}

export type DiplomaStatusResponse = {
	success: boolean
	data: DiplomaStatus
}

// POST /diploma/shipping refusals, in `data.reason`.
export type DiplomaShippingRefusal =
	'disabled' | 'not_eligible' | 'address_required' | 'already_requested'
