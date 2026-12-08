import { diplomaKeys, getDiplomaStatus } from '@/services/diploma'

import { useQuery } from './useQuery'

// Whether the visitor can claim the diploma. It changes when they level up
// or a donation completes; refreshProfile() revalidates it after a points
// award, and returning to the app does too (swr-config).
export function useDiplomaStatus() {
	return useQuery(diplomaKeys.status, getDiplomaStatus)
}
