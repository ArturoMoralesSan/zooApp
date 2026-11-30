import { getPaymentStatus, paymentsKeys } from '@/services/payments'

import { useQuery } from './useQuery'

// Buying and donating stay hidden while the status loads or fails, so a
// visitor never reaches a purchase the server would refuse.
export function usePaymentStatus() {
	const { data } = useQuery(paymentsKeys.status, getPaymentStatus)

	return {
		ticketsEnabled: data?.tickets_enabled === true,
		donationsEnabled: data?.donations_enabled === true,
	}
}
