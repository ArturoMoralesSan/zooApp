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
}

export type DiplomaStatusResponse = {
	success: boolean
	data: DiplomaStatus
}
