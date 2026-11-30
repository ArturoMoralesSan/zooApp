import type { PaymentStatus, PaymentStatusResponse } from '@/types/payments'

import { api } from './api'

export const paymentsKeys = {
	status: '/payments/status',
}

// Anything but an explicit `true` counts as off: until the zoo connects a
// payment gateway the app only shows prices.
export async function getPaymentStatus(): Promise<PaymentStatus> {
	const response = await api<PaymentStatusResponse>(paymentsKeys.status)

	return {
		tickets_enabled: response?.data?.tickets_enabled === true,
		donations_enabled: response?.data?.donations_enabled === true,
	}
}
