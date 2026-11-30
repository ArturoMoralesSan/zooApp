// GET /payments/status: which payment options the server allows today.
export type PaymentStatus = {
	tickets_enabled: boolean
	donations_enabled: boolean
}

export type PaymentStatusResponse = {
	success?: boolean
	data?: Partial<PaymentStatus>
}
