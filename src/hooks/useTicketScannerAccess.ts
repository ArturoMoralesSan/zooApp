import { getTicketScannerAccess, ticketsKeys } from '@/services/tickets'

import { useQuery } from './useQuery'

// Whether this account may scan tickets at the gates (staff only).
// While it loads or fails the scanner is hidden.
export function useTicketScannerAccess() {
	return useQuery(ticketsKeys.scanner, getTicketScannerAccess)
}
